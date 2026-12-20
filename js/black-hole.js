/* ==========================================================================
   BlackHoleBackground — Full-Page Interactive WebGL Gravitational Lensing
   Spans the entire viewport behind all sections, reacting smoothly to
   pointer movement, proximity to the event horizon, and scroll depth.
   ========================================================================== */

export class BlackHoleBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.program = null;
    this.rafId = null;
    this.isPageVisible = !document.hidden;
    this.startTime = performance.now();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Smooth interactive pointer & scroll state
    this.targetMouse = { x: 0, y: 0 };
    this.currentMouse = { x: 0, y: 0 };
    this.targetHover = 0;
    this.currentHover = 0;
    this.targetScroll = 0;
    this.currentScroll = 0;

    this.onResizeBound = this.resize.bind(this);
    this.onPointerMoveBound = this.onPointerMove.bind(this);
    this.onPointerLeaveBound = this.onPointerLeave.bind(this);
    this.onScrollBound = this.onScroll.bind(this);
    this.onVisibilityBound = this.onVisibilityChange.bind(this);
    this.renderFrameBound = this.renderFrame.bind(this);

    this.init();
  }

  init() {
    const gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    }) || this.canvas.getContext('experimental-webgl');

    if (!gl) {
      this.canvas.classList.add('is-fallback');
      return;
    }

    this.gl = gl;

    const vertSrc = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fragSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uHover;
      uniform float uScroll;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.86, -0.5, 0.5, 0.86);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.05 + vec2(17.1, 31.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 p = (vUv - 0.5) * aspect * 2.0;

        // Subtle scroll shift so the black hole breathes as you travel the archive
        p.y += (uScroll - 0.5) * 0.14;

        // Cursor position in aspect-corrected space
        vec2 mousePos = uMouse * aspect;
        vec2 toMouse = p - mousePos;
        float mouseDist = length(toMouse);
        float mouseToCenter = length(mousePos);

        // Alive cursor gravitational ripple & local lensing pull
        float cursorPull = exp(-mouseDist * mouseDist * 3.2) * uHover;
        vec2 swirlDir = vec2(-toMouse.y, toMouse.x);
        p += swirlDir * cursorPull * 0.085;
        p -= toMouse * cursorPull * 0.055;

        // Proximity to central black hole boosts photon ring & accretion energy
        float coreHoverBoost = exp(-mouseToCenter * mouseToCenter * 2.4) * uHover;

        float t = uTime * 0.24;
        float r = length(p);
        float horizon = 0.31 + coreHoverBoost * 0.02;

        // Gravitational lensing deflection around the event horizon
        float safeR = max(r, horizon * 0.92);
        float bendStrength = (0.19 + coreHoverBoost * 0.05) / (safeR * safeR + 0.055);

        // Fluid organic flow + cursor disturbance
        float flowX = p.x * 1.15 - t * 1.45 - uMouse.x * 0.25 * uHover;
        float n1 = fbm(vec2(flowX, p.y * 2.2 + t * 0.25));
        float n2 = fbm(vec2(p.x * 1.8 + t * 0.6, p.y * 3.0 - t * 0.35 + cursorPull * 0.4));

        // Deflect y coordinate so horizontal stream wraps smoothly over & under the void
        float ySign = p.y >= 0.0 ? 1.0 : -1.0;
        float deflectedY = p.y - ySign * bendStrength * (0.48 + 0.34 * n1);

        float streamWave = 0.045 * sin(p.x * 1.6 - t * 1.8) + (n1 - 0.5) * 0.16;
        float distToStream = abs(deflectedY + streamWave);

        // Core bright stream + atmospheric smoky halo
        float coreBand = exp(-distToStream * distToStream * 64.0);
        float midHalo = exp(-distToStream * distToStream * 10.5);
        float smokeHalo = exp(-distToStream * distToStream * 2.6) * (0.45 + 0.75 * n2);

        // Grazing arcs & interactive cursor shimmer
        float grazing = exp(-pow((r - horizon * 1.24) * 4.2, 2.0));
        float arcIntensity = grazing * (0.45 + 0.65 * n1 + coreHoverBoost * 0.45);
        float cursorGlow = cursorPull * 0.22 * (0.5 + 0.5 * n2);

        float streamLight = coreBand * 1.05 + midHalo * 0.52 + smokeHalo * 0.32 + arcIntensity * 0.42 + cursorGlow;

        float edgeFade = smoothstep(2.3, 0.25, abs(p.x));
        streamLight *= mix(0.55, 1.0, edgeFade);

        // Luminous photon ring — intensifies when hovering near the black hole
        float photonRing = exp(-pow((r - horizon) * 60.0, 2.0)) * (0.88 + coreHoverBoost * 0.75);
        float innerGlow = exp(-pow((r - horizon * 1.04) * 16.0, 2.0)) * (0.28 + coreHoverBoost * 0.35);

        // #08090D base, white/silver light, subtle warm champagne secondary highlights
        vec3 bgBase = vec3(0.031, 0.035, 0.051);
        vec3 silver = vec3(0.86, 0.88, 0.92);
        vec3 champagne = vec3(0.90, 0.82, 0.68);
        vec3 pureWhite = vec3(0.98, 0.98, 0.99);

        vec3 streamColor = mix(silver, champagne, smoothstep(0.32, 0.85, n2) * (0.32 + coreHoverBoost * 0.18));
        streamColor = mix(streamColor, pureWhite, clamp(coreBand * 1.1, 0.0, 1.0));

        vec3 col = bgBase + streamColor * streamLight;
        col += mix(silver, champagne, 0.28) * (photonRing + innerGlow);

        // Pure black central void (#000000)
        float voidMask = smoothstep(horizon - 0.008, horizon + 0.006, r);
        col = mix(vec3(0.0), col, voidMask);

        // Soft vertical atmospheric fade
        float verticalFade = smoothstep(1.15, 0.12, abs(p.y));
        col = mix(bgBase * 0.85, col, mix(0.28, 1.0, verticalFade));

        col = col / (1.0 + col * 0.22);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const vs = this.compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      this.canvas.classList.add('is-fallback');
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      this.canvas.classList.add('is-fallback');
      return;
    }

    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.uTime = gl.getUniformLocation(program, 'uTime');
    this.uResolution = gl.getUniformLocation(program, 'uResolution');
    this.uMouse = gl.getUniformLocation(program, 'uMouse');
    this.uHover = gl.getUniformLocation(program, 'uHover');
    this.uScroll = gl.getUniformLocation(program, 'uScroll');

    this.resize();
    this.onScroll();
    this.draw(1.2);

    window.addEventListener('resize', this.onResizeBound, { passive: true });
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    document.addEventListener('pointerleave', this.onPointerLeaveBound, { passive: true });
    window.addEventListener('scroll', this.onScrollBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityBound);

    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.renderFrameBound);
    }
  }

  onPointerMove(e) {
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    this.targetMouse.x = nx;
    this.targetMouse.y = ny;
    this.targetHover = 1;
  }

  onPointerLeave() {
    this.targetHover = 0;
  }

  onScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    this.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  onVisibilityChange() {
    this.isPageVisible = !document.hidden;
    if (this.isPageVisible && !this.reducedMotion && !this.rafId) {
      this.rafId = requestAnimationFrame(this.renderFrameBound);
    }
  }

  compileShader(type, src) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  resize() {
    if (!this.gl) return;
    const isMobile = window.innerWidth <= 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.1 : 1.5);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.gl.viewport(0, 0, width, height);
    }
  }

  draw(elapsedSeconds) {
    if (!this.gl || !this.program) return;
    this.gl.uniform1f(this.uTime, elapsedSeconds);
    this.gl.uniform2f(this.uResolution, this.canvas.width, this.canvas.height);
    this.gl.uniform2f(this.uMouse, this.currentMouse.x, this.currentMouse.y);
    this.gl.uniform1f(this.uHover, this.currentHover);
    this.gl.uniform1f(this.uScroll, this.currentScroll);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  renderFrame(now) {
    if (!this.isPageVisible || this.reducedMotion) {
      this.rafId = null;
      return;
    }

    // Smoothly interpolate mouse, hover, and scroll uniforms
    this.currentMouse.x += (this.targetMouse.x - this.currentMouse.x) * 0.08;
    this.currentMouse.y += (this.targetMouse.y - this.currentMouse.y) * 0.08;
    this.currentHover += (this.targetHover - this.currentHover) * 0.06;
    this.currentScroll += (this.targetScroll - this.currentScroll) * 0.08;

    const elapsed = (now - this.startTime) * 0.001;
    this.draw(elapsed);
    this.rafId = requestAnimationFrame(this.renderFrameBound);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    document.removeEventListener('pointerleave', this.onPointerLeaveBound);
    window.removeEventListener('scroll', this.onScrollBound);
    document.removeEventListener('visibilitychange', this.onVisibilityBound);
  }
}
