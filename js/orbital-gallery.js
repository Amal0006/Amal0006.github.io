/* ==========================================================================
   OrbitalProjectGallery, OrbitProjectItem & ProjectDetailPanel
   Inspired by Reference 1: 3D tilted elliptical orbit around a central
   gravitational void, with smooth depth scaling, hover slow/pause, and
   an accessible expanded case-study presentation.
   ========================================================================== */

import { PROJECTS } from './projects-data.js';

export class OrbitalProjectGallery {
  constructor(rootEl) {
    this.root = rootEl;
    this.stage = rootEl.querySelector('#orbitStage');
    this.ringSvg = rootEl.querySelector('#orbitRingSvg');
    this.itemsContainer = rootEl.querySelector('#orbitItems');
    this.detailBackdrop = document.getElementById('projectDetailBackdrop');
    this.detailPanel = document.getElementById('projectDetailPanel');
    this.detailCloseBtn = document.getElementById('projectDetailClose');

    this.items = [];
    this.baseAngle = 0;
    this.angularVelocity = 0.16; // calm, deliberate rad/sec
    this.currentSpeedFactor = 1;
    this.targetSpeedFactor = 1;
    this.isPausedByModal = false;
    this.isVisible = true;
    this.lastFrameTime = null;
    this.rafId = null;
    this.lastFocusedTrigger = null;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.onResizeBound = this.updateLayoutMetrics.bind(this);
    this.tickBound = this.tick.bind(this);

    this.init();
  }

  init() {
    if (!this.itemsContainer) return;

    this.renderItems();
    this.bindModalEvents();
    this.updateLayoutMetrics();
    this.positionItems();

    window.addEventListener('resize', this.onResizeBound, { passive: true });

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            this.isVisible = entry.isIntersecting;
            if (this.isVisible && !this.shouldUseStaticLayout() && !this.rafId) {
              this.lastFrameTime = null;
              this.rafId = requestAnimationFrame(this.tickBound);
            } else if (!this.isVisible && this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
          });
        },
        { threshold: 0.05 }
      );
      this.observer.observe(this.root);
    }

    if (!this.shouldUseStaticLayout()) {
      this.rafId = requestAnimationFrame(this.tickBound);
    }
  }

  shouldUseStaticLayout() {
    return this.reducedMotion || window.innerWidth <= 768;
  }

  renderItems() {
    this.itemsContainer.innerHTML = '';
    this.items = PROJECTS.map((project, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'orbit-item';
      btn.setAttribute('aria-label', `Inspect Case ${project.number}: ${project.title}`);
      btn.dataset.projectId = project.id;

      btn.innerHTML = `
        <span class="orbit-item-frame">
          <img src="${project.thumbnail}" alt="${project.title} preview" loading="lazy">
          <span class="orbit-item-num">${project.number}</span>
        </span>
        <span class="orbit-item-label">
          <span class="orbit-item-title">${project.title}</span>
          <span class="orbit-item-cat">${project.category}</span>
        </span>
      `;

      btn.addEventListener('mouseenter', () => {
        if (!this.shouldUseStaticLayout()) {
          this.targetSpeedFactor = 0.08; // gently slow/pause on hover
        }
      });

      btn.addEventListener('mouseleave', () => {
        if (!this.isPausedByModal) {
          this.targetSpeedFactor = 1;
        }
      });

      btn.addEventListener('focus', () => {
        if (!this.shouldUseStaticLayout()) {
          this.targetSpeedFactor = 0;
        }
      });

      btn.addEventListener('blur', () => {
        if (!this.isPausedByModal) {
          this.targetSpeedFactor = 1;
        }
      });

      btn.addEventListener('click', () => {
        this.openProjectDetail(project, btn);
      });

      this.itemsContainer.appendChild(btn);

      return {
        el: btn,
        project,
        offsetAngle: (index / PROJECTS.length) * Math.PI * 2,
      };
    });
  }

  updateLayoutMetrics() {
    if (!this.stage) return;
    const isStatic = this.shouldUseStaticLayout();
    this.root.classList.toggle('is-static-grid', isStatic);

    if (isStatic) {
      this.items.forEach(({ el }) => {
        el.style.transform = '';
        el.style.opacity = '';
        el.style.zIndex = '';
      });
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      return;
    }

    const rect = this.stage.getBoundingClientRect();
    const w = rect.width || 1000;
    const h = rect.height || 580;

    // Responsive elliptical radii
    this.rx = Math.min(w * 0.39, 430);
    this.ry = Math.min(h * 0.27, 155);
    this.tilt = -0.14; // subtle diagonal tilt matching Reference 1

    if (this.ringSvg) {
      const ellipse = this.ringSvg.querySelector('ellipse');
      if (ellipse) {
        ellipse.setAttribute('cx', String(w / 2));
        ellipse.setAttribute('cy', String(h / 2));
        ellipse.setAttribute('rx', String(this.rx));
        ellipse.setAttribute('ry', String(this.ry));
        ellipse.setAttribute(
          'transform',
          `rotate(${(this.tilt * 180) / Math.PI} ${w / 2} ${h / 2})`
        );
      }
    }

    if (!this.rafId && this.isVisible && !this.reducedMotion) {
      this.lastFrameTime = null;
      this.rafId = requestAnimationFrame(this.tickBound);
    }

    this.positionItems();
  }

  positionItems() {
    if (this.shouldUseStaticLayout() || !this.stage) return;

    const cosT = Math.cos(this.tilt);
    const sinT = Math.sin(this.tilt);

    this.items.forEach((item) => {
      const theta = this.baseAngle + item.offsetAngle;
      const ex = Math.cos(theta) * this.rx;
      const ey = Math.sin(theta) * this.ry;

      // Apply elliptical tilt
      const x = ex * cosT - ey * sinT;
      const y = ex * sinT + ey * cosT;

      // Depth factor: -1 (back) to +1 (front)
      const depth = Math.sin(theta);
      const scale = 0.78 + ((depth + 1) * 0.5) * 0.3; // 0.78 -> 1.08
      const opacity = 0.62 + ((depth + 1) * 0.5) * 0.38; // 0.62 -> 1.0
      const zIndex = Math.round(20 + depth * 15);

      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      item.el.style.opacity = opacity.toFixed(3);
      item.el.style.zIndex = String(zIndex);
    });
  }

  tick(now) {
    if (this.shouldUseStaticLayout() || !this.isVisible) {
      this.rafId = null;
      return;
    }

    if (this.lastFrameTime === null) {
      this.lastFrameTime = now;
    }
    const dt = Math.min(0.05, (now - this.lastFrameTime) * 0.001);
    this.lastFrameTime = now;

    // Smoothly ease speed factor toward target
    const target = this.isPausedByModal ? 0 : this.targetSpeedFactor;
    this.currentSpeedFactor += (target - this.currentSpeedFactor) * Math.min(1, dt * 5.5);

    this.baseAngle = (this.baseAngle + this.angularVelocity * this.currentSpeedFactor * dt) % (Math.PI * 2);
    this.positionItems();

    this.rafId = requestAnimationFrame(this.tickBound);
  }

  /* ---------- ProjectDetailPanel (Modal Presentation) ---------- */
  bindModalEvents() {
    if (!this.detailBackdrop) return;

    if (this.detailCloseBtn) {
      this.detailCloseBtn.addEventListener('click', () => this.closeProjectDetail());
    }

    this.detailBackdrop.addEventListener('click', (e) => {
      if (e.target === this.detailBackdrop) {
        this.closeProjectDetail();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.detailBackdrop.classList.contains('is-open')) {
        this.closeProjectDetail();
      }
    });
  }

  openProjectDetail(project, triggerEl) {
    if (!this.detailBackdrop || !this.detailPanel) return;

    this.lastFocusedTrigger = triggerEl || document.activeElement;
    this.isPausedByModal = true;

    // Populate modal content
    const numEl = this.detailPanel.querySelector('#detailCaseNum');
    const catEl = this.detailPanel.querySelector('#detailCategory');
    const titleEl = this.detailPanel.querySelector('#detailTitle');
    const overviewEl = this.detailPanel.querySelector('#detailOverview');
    const problemEl = this.detailPanel.querySelector('#detailProblem');
    const implEl = this.detailPanel.querySelector('#detailImplementation');
    const stackEl = this.detailPanel.querySelector('#detailStack');
    const demoNoteEl = this.detailPanel.querySelector('#detailDemoNote');
    const linksEl = this.detailPanel.querySelector('#detailLinks');
    const tabsEl = this.detailPanel.querySelector('#detailShotTabs');
    const imgEl = this.detailPanel.querySelector('#detailShotImg');
    const capEl = this.detailPanel.querySelector('#detailShotCaption');

    if (numEl) numEl.textContent = `CASE ${project.number}`;
    if (catEl) catEl.textContent = project.category;
    if (titleEl) titleEl.textContent = project.title;
    if (overviewEl) overviewEl.textContent = project.overview;
    if (problemEl) problemEl.textContent = project.problem;
    if (implEl) implEl.textContent = project.implementation;

    if (stackEl) {
      stackEl.innerHTML = project.stack
        .map((tech) => `<span class="case-tech">${tech}</span>`)
        .join('');
    }

    if (demoNoteEl) {
      if (project.demoNote) {
        demoNoteEl.textContent = project.demoNote;
        demoNoteEl.hidden = false;
      } else {
        demoNoteEl.hidden = true;
      }
    }

    if (linksEl) {
      const linkItems = [];
      if (project.liveUrl) {
        linkItems.push(
          `<a class="case-link case-link--primary" href="${project.liveUrl}" target="_blank" rel="noopener">${project.liveLabel || 'Live Demo'} &rarr;</a>`
        );
      }
      if (project.githubUrl) {
        linkItems.push(
          `<a class="case-link case-link--secondary" href="${project.githubUrl}" target="_blank" rel="noopener">${project.githubLabel || 'GitHub'}</a>`
        );
      }
      if (project.extraLinks) {
        project.extraLinks.forEach((ext) => {
          linkItems.push(
            `<a class="case-link case-link--secondary" href="${ext.url}" target="_blank" rel="noopener">${ext.label}</a>`
          );
        });
      }
      linksEl.innerHTML = linkItems.join('');
    }

    const shots = project.screenshots && project.screenshots.length
      ? project.screenshots
      : [{ src: project.thumbnail, label: 'Preview', caption: project.title }];

    const setShot = (shot) => {
      if (imgEl) {
        imgEl.src = shot.src;
        imgEl.alt = `${project.title} — ${shot.label}`;
      }
      if (capEl) {
        capEl.textContent = shot.caption;
      }
    };

    setShot(shots[0]);

    if (tabsEl) {
      if (shots.length > 1) {
        tabsEl.hidden = false;
        tabsEl.innerHTML = '';
        shots.forEach((shot, i) => {
          const tab = document.createElement('button');
          tab.type = 'button';
          tab.className = 'evidence-tab';
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
          tab.textContent = shot.label;
          tab.addEventListener('click', () => {
            tabsEl.querySelectorAll('.evidence-tab').forEach((t) => t.setAttribute('aria-selected', 'false'));
            tab.setAttribute('aria-selected', 'true');
            setShot(shot);
          });
          tabsEl.appendChild(tab);
        });
      } else {
        tabsEl.hidden = true;
        tabsEl.innerHTML = '';
      }
    }

    this.detailBackdrop.classList.add('is-open');
    this.detailBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (this.detailCloseBtn) {
      this.detailCloseBtn.focus();
    }
  }

  closeProjectDetail() {
    if (!this.detailBackdrop) return;
    this.detailBackdrop.classList.remove('is-open');
    this.detailBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    this.isPausedByModal = false;
    this.targetSpeedFactor = 1;

    if (this.lastFocusedTrigger && typeof this.lastFocusedTrigger.focus === 'function') {
      this.lastFocusedTrigger.focus();
    }
  }
}
