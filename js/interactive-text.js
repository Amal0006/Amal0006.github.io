/* ==========================================================================
   InteractiveHeading — Editorial Vector-Box Hover & Drag Effect
   Hovering a character reveals a dashed bounding frame with corner anchor
   squares and dimensions; clicking and dragging moves the character freely
   with live (+dx, +dy) coordinates before springing back on release.
   ========================================================================== */

export function initInteractiveHeadings() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('.hero-title, .section-heading');

  targets.forEach((heading) => {
    if (heading.dataset.ihEnhanced === 'true') return;
    const rawText = heading.textContent.replace(/\s+/g, ' ').trim();
    if (!rawText) return;

    heading.setAttribute('aria-label', rawText);
    heading.dataset.ihEnhanced = 'true';
    heading.classList.add('ih-heading');

    const fragment = document.createDocumentFragment();
    Array.from(heading.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        appendWords(node.textContent, fragment, reducedMotion);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
        const em = document.createElement('em');
        appendWords(node.textContent, em, reducedMotion);
        fragment.appendChild(em);
      } else {
        fragment.appendChild(node.cloneNode(true));
      }
    });

    heading.innerHTML = '';
    heading.appendChild(fragment);
  });
}

function appendWords(text, container, reducedMotion) {
  const tokens = text.split(/(\s+)/);
  tokens.forEach((token) => {
    if (!token) return;
    if (/^\s+$/.test(token)) {
      container.appendChild(document.createTextNode(' '));
      return;
    }

    const wordSpan = document.createElement('span');
    wordSpan.className = 'ih-word';
    wordSpan.setAttribute('aria-hidden', 'true');

    Array.from(token).forEach((ch) => {
      const wrap = document.createElement('span');
      wrap.className = 'ih-char-wrap';

      const ghost = document.createElement('span');
      ghost.className = 'ih-ghost';
      ghost.textContent = ch;

      const charSpan = document.createElement('span');
      charSpan.className = 'ih-char';
      charSpan.textContent = ch;

      const box = document.createElement('span');
      box.className = 'ih-box';
      box.innerHTML = `
        <span class="ih-coord"></span>
        <span class="ih-handle ih-tl"></span>
        <span class="ih-handle ih-tr"></span>
        <span class="ih-handle ih-bl"></span>
        <span class="ih-handle ih-br"></span>
      `;

      wrap.appendChild(ghost);
      wrap.appendChild(charSpan);
      wrap.appendChild(box);

      if (!reducedMotion) {
        const coord = box.querySelector('.ih-coord');
        let isDragging = false;
        let startX = 0;
        let startY = 0;

        const formatSigned = (n) => (n >= 0 ? `+${n}` : `${n}`);

        wrap.addEventListener('pointerenter', () => {
          if (isDragging) return;
          const rect = wrap.getBoundingClientRect();
          wrap.style.setProperty('--ih-dx', '0px');
          wrap.style.setProperty('--ih-dy', '-10px');
          if (coord) {
            coord.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
          }
          wrap.classList.add('is-active');
        });

        wrap.addEventListener('pointerleave', () => {
          if (isDragging) return;
          wrap.classList.remove('is-active');
        });

        wrap.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          isDragging = true;
          startX = e.clientX;
          startY = e.clientY;
          wrap.setPointerCapture(e.pointerId);
          wrap.classList.add('is-active', 'is-dragging');
          wrap.style.setProperty('--ih-dx', '0px');
          wrap.style.setProperty('--ih-dy', '0px');
          if (coord) coord.textContent = '+0, +0';
        });

        wrap.addEventListener('pointermove', (e) => {
          if (!isDragging) return;
          const dx = Math.round(Math.max(-140, Math.min(140, e.clientX - startX)));
          const dy = Math.round(Math.max(-120, Math.min(120, e.clientY - startY)));
          wrap.style.setProperty('--ih-dx', `${dx}px`);
          wrap.style.setProperty('--ih-dy', `${dy}px`);
          if (coord) {
            coord.textContent = `${formatSigned(dx)}, ${formatSigned(dy)}`;
          }
        });

        const endDrag = (e) => {
          if (!isDragging) return;
          isDragging = false;
          if (wrap.hasPointerCapture(e.pointerId)) {
            wrap.releasePointerCapture(e.pointerId);
          }
          wrap.classList.remove('is-dragging');
          wrap.style.setProperty('--ih-dx', '0px');
          wrap.style.setProperty('--ih-dy', '0px');
          if (!wrap.matches(':hover')) {
            wrap.classList.remove('is-active');
          } else if (coord) {
            const rect = wrap.getBoundingClientRect();
            coord.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
          }
        };

        wrap.addEventListener('pointerup', endDrag);
        wrap.addEventListener('pointercancel', endDrag);
      }

      wordSpan.appendChild(wrap);
    });

    container.appendChild(wordSpan);
  });
}
