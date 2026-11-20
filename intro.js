/**
 * मुट्ठी POLICE — 3D Reactive Oni Mask Intro Engine
 *
 * Fully mouse-reactive 3D Japanese Oni Mask sculpted into a digital glyph matrix.
 * - Authentic Oni mask features: sweeping curved horns, heavy V-brow wrinkles,
 *   piercing slanted eyes with pupils that track the cursor, broad flared snout,
 *   and snarling fanged mouth with prominent upper fangs and lower upward-pointing tusks.
 * - Full 3D perspective head tilt (yaw/pitch) tracking mouse movements with organic breathing.
 * - Dynamic mouse disturbance ripple & phosphor flare in the glyph matrix.
 * - Reactive red cyber-worms that slither toward the pointer.
 * - Classic CRT scanline curvature, phosphor flickers, and CRT tube shutdown on ENTER.
 *
 * Pure Canvas 2D — zero dependencies, works on file:// and http://.
 */

import { storage } from './storage.js';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/\\|=+-*#$%&@!?;:~^';
const INK = [57, 211, 83];     // #39d353 — Mutthi green
const INK_HOT = [214, 255, 220];
const RED = [255, 42, 28];     // Oni eyes / fangs / worms
const RED_HOT = [255, 220, 190];
const LEVELS = 24;

const T_RAIN = 1600;           // ms: glyphs pour down and fill the wall
const T_FACE = 1200;           // ms: demon face resolves out of the wall
const T_BOOT = T_RAIN + T_FACE;

const TERMINAL_LINES = [
  ['> intercepting urge process ........', ''],
  ['> demon pid 0x6d75 :: TERMINATED', 'ok'],
  ['> mounting streak ledger ............', ''],
  ['> discipline protocol :: ARMED', 'ok'],
  ['> booting मुट्ठी POLICE HQ_', 'ok'],
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const randInt = (n) => Math.floor(Math.random() * n);
const randGlyph = () => randInt(GLYPHS.length);

function buildPalette(base, hot) {
  const out = [];
  for (let i = 0; i < LEVELS; i++) {
    const b = i / (LEVELS - 1);
    const heat = clamp((b - 0.72) / 0.28, 0, 1);
    const r = Math.round(base[0] + (hot[0] - base[0]) * heat);
    const g = Math.round(base[1] + (hot[1] - base[1]) * heat);
    const bl = Math.round(base[2] + (hot[2] - base[2]) * heat);
    out.push(`rgba(${r},${g},${bl},${(0.06 + 0.94 * b).toFixed(3)})`);
  }
  return out;
}

const level = (b) => clamp(Math.round(b * (LEVELS - 1)), 0, LEVELS - 1);

export class IntroController {
  constructor(app) {
    this.app = app;
    this.section = document.getElementById('view-intro');
    this.stage = document.getElementById('intro-stage');
    this.canvas = document.getElementById('intro-glyph-canvas');
    if (!this.section || !this.stage || !this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.running = false;
    this.exiting = false;
    this.readyShown = false;
    this.raf = 0;
    this.frame = 0;

    // 3D Mouse Tracking State
    this.pointer = null;
    this.mouseWorld = { x: 0, y: 0 };
    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;

    // Offscreen 3D Oni Mask Buffer (ultra-fast dynamic rasterization)
    this.mw = 380;
    this.mh = 210;
    this.offCanvas = document.createElement('canvas');
    this.offCanvas.width = this.mw;
    this.offCanvas.height = this.mh;
    this.offCtx = this.offCanvas.getContext('2d');

    this.redCanvas = document.createElement('canvas');
    this.redCanvas.width = this.mw;
    this.redCanvas.height = this.mh;
    this.redCtx = this.redCanvas.getContext('2d');

    this.worms = [];
    this.nextWorm = 0;

    this.inkPalette = buildPalette(INK, INK_HOT);
    this.redPalette = buildPalette(RED, RED_HOT);

    this.loop = this.loop.bind(this);
    this.bindUI();
  }

  // ------------------------------------------------------------------ UI --
  bindUI() {
    this.enterBtn = document.getElementById('btn-intro-enter');
    this.enterLabel = this.section.querySelector('.intro-enter-label');
    this.enterGlyphRows = Array.from(this.section.querySelectorAll('.intro-enter-glyphs'));
    this.titleScramble = this.section.querySelector('.intro-title-scramble');
    this.terminal = document.getElementById('intro-terminal');

    this.enterBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.enter();
    });
    this.enterBtn?.addEventListener('pointerenter', () => {
      if (this.enterLabel) this.scramble(this.enterLabel, 'ENTER', 380);
    });

    // Window-level mouse tracking for smooth responsive head tilt
    window.addEventListener('pointermove', (e) => {
      if (!this.running) return;
      this.pointer = { x: e.clientX, y: e.clientY };
      const W = window.innerWidth, H = window.innerHeight;
      this.targetYaw = ((e.clientX - W * 0.5) / (W * 0.5)) * 0.45;
      this.targetPitch = ((e.clientY - H * 0.5) / (H * 0.5)) * 0.35;
    });

    window.addEventListener('pointerleave', () => {
      this.pointer = null;
      this.targetYaw = 0;
      this.targetPitch = 0;
    });

    // Click anywhere on wall skips boot directly to active state
    this.stage.parentElement.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return;
      this.skipBoot();
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      if (!this.running) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.layout();
        if (this.reduced) this.drawFrame(T_BOOT + 1);
      }, 150);
    });

    document.addEventListener('visibilitychange', () => {
      if (!this.running || this.reduced) return;
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.pausedAt = performance.now();
      } else {
        if (this.pausedAt) this.t0 += performance.now() - this.pausedAt;
        this.pausedAt = 0;
        this.raf = requestAnimationFrame(this.loop);
      }
    });
  }

  // Router hook: called by app.navigateTo('intro')
  render() {
    this.start();
  }

  start() {
    if (!this.ctx) return;
    document.body.classList.add('intro-mode');
    this.updateTelemetry();
    this.section.classList.remove('is-ready', 'is-exiting');
    this.stage.classList.remove('crt-off');
    if (this.terminal) this.terminal.textContent = '';
    this.section.scrollTop = 0;
    this.exiting = false;
    this.readyShown = false;
    this.worms = [];
    this.nextWorm = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;

    this.layout();

    const skipAnim = this.reduced || new URLSearchParams(window.location.search).has('skip');
    this.t0 = performance.now() - (skipAnim ? T_BOOT + 1 : 0);
    this.running = true;
    cancelAnimationFrame(this.raf);

    if (this.reduced) {
      this.drawFrame(T_BOOT + 1);
    } else {
      this.raf = requestAnimationFrame(this.loop);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!this.running) return;
        this.layout();
        if (this.reduced) this.drawFrame(T_BOOT + 1);
      });
    }
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    document.body.classList.remove('intro-mode');
  }

  skipBoot() {
    if (!this.running || this.exiting) return;
    const t = performance.now() - this.t0;
    if (t < T_BOOT) this.t0 = performance.now() - T_BOOT;
  }

  updateTelemetry() {
    try {
      const st = storage.getStreakData();
      const tier = storage.getStreakTier(st.currentStreak || 0);
      const pad = (n) => String(n || 0).padStart(2, '0');
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('intro-fact-streak', pad(st.currentStreak));
      set('intro-fact-best', pad(st.bestStreak));
      set('intro-fact-rank', (tier.title || 'Cadet').split('//')[0].trim());
    } catch (e) {
      // Storage fallback
    }
  }

  scramble(el, finalText, duration = 450) {
    const start = performance.now();
    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const reveal = Math.floor(p * finalText.length);
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        out += i < reveal || ch === ' ' ? ch : GLYPHS[randGlyph()];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  refreshEnterGlyphs() {
    for (const row of this.enterGlyphRows) {
      let s = '';
      for (let i = 0; i < 22; i++) s += GLYPHS[randGlyph()];
      row.textContent = s;
    }
  }

  // --------------------------------------------------------------- ENTER --
  enter() {
    if (this.exiting) return;
    this.app.playAudio('check');
    this.app.vibrate(40);

    const go = () => {
      this.exiting = false;
      this.stop();
      this.app.navigateTo('dashboard');
      this.app.showToast('Welcome to Mutthi Police HQ. Protocol active.', 'success');
    };

    if (this.reduced || !this.running) {
      go();
      return;
    }

    this.exiting = true;
    this.section.classList.add('is-exiting');
    this.section.scrollTop = 0;
    this.typeTerminal();
    setTimeout(() => this.stage.classList.add('crt-off'), 700);
    setTimeout(go, 1300);
  }

  typeTerminal() {
    if (!this.terminal) return;
    this.terminal.textContent = '';
    TERMINAL_LINES.forEach(([text, cls], i) => {
      setTimeout(() => {
        const line = document.createElement('span');
        line.textContent = text + '\n';
        if (cls) line.className = cls;
        this.terminal.appendChild(line);
      }, i * 120);
    });
  }

  // -------------------------------------------------------------- LAYOUT --
  layout() {
    const rect = this.stage.getBoundingClientRect();
    const W = Math.max(1, Math.round(rect.width));
    const H = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    Object.assign(this, { W, H, dpr });

    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ch = clamp(Math.min(W, H) * 0.0186, 11, 18);
    const cw = ch * 0.6;
    const cols = Math.ceil(W / cw);
    const rows = Math.ceil(H / ch);
    Object.assign(this, { cw, ch, cols, rows });
    this.font = `700 ${Math.round(ch * 0.88)}px "JetBrains Mono", ui-monospace, Consolas, monospace`;

    const n = cols * rows;
    this.chars = new Uint8Array(n);
    this.jitter = new Float32Array(n);
    for (let r = 0; r < rows; r++) {
      const rowGain = 0.85 + Math.random() * 0.28;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        this.chars[i] = randGlyph();
        this.jitter[i] = rowGain * (0.8 + Math.random() * 0.35);
      }
    }

    this.colDelay = new Float32Array(cols);
    for (let c = 0; c < cols;) {
      const block = 3 + randInt(8);
      const d = Math.random();
      for (let k = 0; k < block && c < cols; k++, c++) this.colDelay[c] = clamp(d + (Math.random() - 0.5) * 0.08, 0, 1);
    }

    // Static buffer for CRT TV collapse
    this.noise = document.createElement('canvas');
    this.noise.width = Math.ceil(W / 3);
    this.noise.height = Math.ceil(H / 3);
    this.noiseCtx = this.noise.getContext('2d');
    this.noiseImg = this.noiseCtx.createImageData(this.noise.width, this.noise.height);
  }

  // ------------------------------------------------------ 3D ONI GEOMETRY --
  project3D(x, y, z, cx, cy, scaleVal, cyaw, syaw, cpitch, spitch) {
    // Yaw rotation
    const x1 = x * cyaw + z * syaw;
    const z1 = -x * syaw + z * cyaw;
    // Pitch rotation
    const y2 = y * cpitch - z1 * spitch;
    const z2 = y * spitch + z1 * cpitch;
    // Perspective division
    const fov = 2.4;
    const k = fov / (fov + z2);
    return {
      x: cx + x1 * scaleVal * k,
      y: cy + y2 * scaleVal * k,
      z: z2,
      k: k
    };
  }

  render3DOniMask(yawVal, pitchVal, cx, cy, scaleVal) {
    const { mw, mh, offCtx, redCtx } = this;
    const cyaw = Math.cos(yawVal), syaw = Math.sin(yawVal);
    const cpitch = Math.cos(pitchVal), spitch = Math.sin(pitchVal);
    const P = (x, y, z) => this.project3D(x, y, z, cx, cy, scaleVal, cyaw, syaw, cpitch, spitch);

    offCtx.fillStyle = '#000';
    offCtx.fillRect(0, 0, mw, mh);
    redCtx.fillStyle = '#000';
    redCtx.fillRect(0, 0, mw, mh);

    // Background wall ambient density
    offCtx.fillStyle = 'rgba(120, 120, 120, 1)';
    offCtx.fillRect(0, 0, mw, mh);

    // 1. Dark silhouette boundary carving the Oni mask from the wall
    offCtx.filter = 'blur(6px)';
    offCtx.fillStyle = 'rgba(8, 8, 8, 0.98)';
    offCtx.beginPath();
    const haloPts = [
      P(0, -0.42, 0.2), P(0.24, -0.32, 0.15), P(0.38, -0.58, 0.28), P(0.36, -0.84, 0.35), P(0.26, -0.96, 0.4),
      P(0.18, -0.68, 0.28), P(0.30, -0.22, 0.18), P(0.34, 0.05, 0.22), P(0.26, 0.28, 0.2), P(0.16, 0.46, 0.16),
      P(0, 0.50, 0.14),
      P(-0.16, 0.46, 0.16), P(-0.26, 0.28, 0.2), P(-0.34, 0.05, 0.22), P(-0.30, -0.22, 0.18),
      P(-0.18, -0.68, 0.28), P(-0.26, -0.96, 0.4), P(-0.36, -0.84, 0.35), P(-0.38, -0.58, 0.28), P(-0.24, -0.32, 0.15)
    ];
    haloPts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fill();
    offCtx.filter = 'none';

    // 2. Head base volume
    offCtx.filter = 'blur(2px)';
    const headGrad = offCtx.createRadialGradient(cx, cy - 8, 4, cx, cy, scaleVal * 0.42);
    headGrad.addColorStop(0, 'rgba(180, 180, 180, 1)');
    headGrad.addColorStop(0.5, 'rgba(125, 125, 125, 1)');
    headGrad.addColorStop(0.85, 'rgba(40, 40, 40, 1)');
    headGrad.addColorStop(1, 'rgba(12, 12, 12, 1)');
    offCtx.fillStyle = headGrad;
    offCtx.beginPath();
    const faceOutline = [
      P(0, -0.36, 0.22), P(0.15, -0.32, 0.20), P(0.25, -0.18, 0.18), P(0.28, 0.06, 0.22),
      P(0.22, 0.26, 0.20), P(0.14, 0.42, 0.16), P(0, 0.46, 0.14),
      P(-0.14, 0.42, 0.16), P(-0.22, 0.26, 0.20), P(-0.28, 0.06, 0.22), P(-0.25, -0.18, 0.18), P(-0.15, -0.32, 0.20)
    ];
    faceOutline.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fill();
    offCtx.filter = 'none';

    // 3. HORNS: Ferocious Oni horns curving outward then hooking sharply up!
    for (const side of [-1, 1]) {
      const hornSegs = [
        [0.18 * side, -0.28, 0.18, 0.085],
        [0.26 * side, -0.38, 0.24, 0.078],
        [0.35 * side, -0.52, 0.30, 0.065],
        [0.37 * side, -0.68, 0.35, 0.048],
        [0.32 * side, -0.84, 0.40, 0.030],
        [0.24 * side, -0.96, 0.44, 0.012]
      ];

      offCtx.beginPath();
      hornSegs.forEach((seg, i) => {
        const p = P(seg[0] - seg[3] * 0.45 * side, seg[1], seg[2]);
        i === 0 ? offCtx.moveTo(p.x, p.y) : offCtx.lineTo(p.x, p.y);
      });
      for (let i = hornSegs.length - 1; i >= 0; i--) {
        const seg = hornSegs[i];
        const p = P(seg[0] + seg[3] * 0.7 * side, seg[1], seg[2]);
        offCtx.lineTo(p.x, p.y);
      }
      offCtx.closePath();

      const hBase = P(0.18 * side, -0.28, 0.18);
      const hTip = P(0.24 * side, -0.96, 0.44);
      const hornGrad = offCtx.createLinearGradient(hBase.x, hBase.y, hTip.x, hTip.y);
      hornGrad.addColorStop(0, 'rgba(160, 160, 160, 1)');
      hornGrad.addColorStop(0.6, 'rgba(235, 235, 235, 1)');
      hornGrad.addColorStop(1, 'rgba(255, 255, 255, 1)');
      offCtx.fillStyle = hornGrad;
      offCtx.fill();

      // Ridge bands
      hornSegs.slice(1, -1).forEach(seg => {
        const pL = P(seg[0] - seg[3] * 0.45 * side, seg[1], seg[2]);
        const pR = P(seg[0] + seg[3] * 0.7 * side, seg[1], seg[2]);
        offCtx.beginPath();
        offCtx.moveTo(pL.x, pL.y);
        offCtx.lineTo(pR.x, pR.y);
        offCtx.strokeStyle = 'rgba(20, 20, 20, 0.85)';
        offCtx.lineWidth = 1.8 * pL.k;
        offCtx.stroke();
      });
    }

    // 4. BROW & WRINKLES
    const fCrease1 = P(0, -0.32, 0.24);
    const fCrease2 = P(0, -0.14, 0.26);
    offCtx.beginPath();
    offCtx.moveTo(fCrease1.x, fCrease1.y);
    offCtx.lineTo(fCrease2.x, fCrease2.y);
    offCtx.strokeStyle = 'rgba(15, 15, 15, 0.9)';
    offCtx.lineWidth = 2.5;
    offCtx.stroke();

    for (const side of [-1, 1]) {
      const bOuter = P(0.26 * side, -0.16, 0.24);
      const bMid = P(0.14 * side, -0.18, 0.28);
      const bInner = P(0.02 * side, -0.07, 0.30);
      offCtx.beginPath();
      offCtx.moveTo(bOuter.x, bOuter.y);
      offCtx.quadraticCurveTo(bMid.x, bMid.y, bInner.x, bInner.y);
      offCtx.strokeStyle = 'rgba(255, 255, 255, 1)';
      offCtx.lineWidth = 5 * bMid.k;
      offCtx.lineCap = 'round';
      offCtx.stroke();

      const sOuter = P(0.22 * side, -0.08, 0.18);
      const sInner = P(0.04 * side, -0.04, 0.20);
      offCtx.beginPath();
      offCtx.moveTo(sOuter.x, sOuter.y);
      offCtx.lineTo(sInner.x, sInner.y);
      offCtx.strokeStyle = 'rgba(10, 10, 10, 0.95)';
      offCtx.lineWidth = 6 * sOuter.k;
      offCtx.stroke();
    }

    // 5. CHEEKBONES
    for (const side of [-1, 1]) {
      const c1 = P(0.12 * side, -0.02, 0.20);
      const c2 = P(0.27 * side, 0.08, 0.26);
      const c3 = P(0.18 * side, 0.20, 0.22);
      offCtx.beginPath();
      offCtx.moveTo(c1.x, c1.y);
      offCtx.lineTo(c2.x, c2.y);
      offCtx.lineTo(c3.x, c3.y);
      offCtx.strokeStyle = 'rgba(240, 240, 240, 0.95)';
      offCtx.lineWidth = 4 * c2.k;
      offCtx.lineJoin = 'round';
      offCtx.stroke();
    }

    // 6. NOSE
    const nBridge = P(0, -0.06, 0.28);
    const nTip = P(0, 0.09, 0.32);
    const nFlareL = P(-0.07, 0.11, 0.26);
    const nFlareR = P(0.07, 0.11, 0.26);
    offCtx.beginPath();
    offCtx.moveTo(nBridge.x, nBridge.y);
    offCtx.lineTo(nFlareR.x, nFlareR.y);
    offCtx.lineTo(nTip.x, nTip.y);
    offCtx.lineTo(nFlareL.x, nFlareL.y);
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(235, 235, 235, 0.95)';
    offCtx.fill();

    const nosL = P(-0.035, 0.12, 0.24);
    const nosR = P(0.035, 0.12, 0.24);
    offCtx.fillStyle = 'rgba(10, 10, 10, 0.95)';
    offCtx.beginPath(); offCtx.arc(nosL.x, nosL.y, 2.8 * nosL.k, 0, Math.PI * 2); offCtx.fill();
    offCtx.beginPath(); offCtx.arc(nosR.x, nosR.y, 2.8 * nosR.k, 0, Math.PI * 2); offCtx.fill();

    // 7. SNARLING MOUTH WITH TUSKS (KIBA)
    const mTopL = P(-0.20, 0.18, 0.16);
    const mTopM = P(0, 0.17, 0.22);
    const mTopR = P(0.20, 0.18, 0.16);
    const mBotL = P(-0.17, 0.32, 0.14);
    const mBotM = P(0, 0.37, 0.18);
    const mBotR = P(0.17, 0.32, 0.14);

    offCtx.beginPath();
    offCtx.moveTo(mTopL.x, mTopL.y);
    offCtx.quadraticCurveTo(mTopM.x, mTopM.y, mTopR.x, mTopR.y);
    offCtx.lineTo(mBotR.x, mBotR.y);
    offCtx.quadraticCurveTo(mBotM.x, mBotM.y, mBotL.x, mBotL.y);
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(5, 5, 5, 0.98)';
    offCtx.fill();

    // Upper fangs
    for (const side of [-1, 1]) {
      const fBase = P(0.13 * side, 0.18, 0.18);
      const fTip = P(0.12 * side, 0.28, 0.22);
      offCtx.beginPath();
      offCtx.moveTo(fBase.x - 3.5 * side, fBase.y);
      offCtx.lineTo(fBase.x + 3.5 * side, fBase.y);
      offCtx.lineTo(fTip.x, fTip.y);
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(255, 255, 255, 1)';
      offCtx.fill();
    }

    // Lower tusks (pointing UP) - signature Japanese Oni Mask Tusks!
    for (const side of [-1, 1]) {
      const tBase = P(0.16 * side, 0.34, 0.16);
      const tTip = P(0.15 * side, 0.22, 0.24);
      offCtx.beginPath();
      offCtx.moveTo(tBase.x - 4.5 * side, tBase.y);
      offCtx.lineTo(tBase.x + 4.5 * side, tBase.y);
      offCtx.lineTo(tTip.x, tTip.y);
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(255, 255, 255, 1)';
      offCtx.fill();

      const tBase2 = P(0.07 * side, 0.35, 0.18);
      const tTip2 = P(0.065 * side, 0.27, 0.22);
      offCtx.beginPath();
      offCtx.moveTo(tBase2.x - 2.5 * side, tBase2.y);
      offCtx.lineTo(tBase2.x + 2.5 * side, tBase2.y);
      offCtx.lineTo(tTip2.x, tTip2.y);
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(240, 240, 240, 0.95)';
      offCtx.fill();
    }

    // Chin
    const chinP = P(0, 0.45, 0.16);
    offCtx.beginPath();
    offCtx.arc(chinP.x, chinP.y, 6 * chinP.k, 0, Math.PI * 2);
    offCtx.fillStyle = 'rgba(200, 200, 200, 0.8)';
    offCtx.fill();

    // 8. RED EYES & SNARL
    this.eyeScreenCoords = [];
    for (const side of [-1, 1]) {
      const e1 = P(0.05 * side, -0.06, 0.22);
      const e2 = P(0.20 * side, -0.01, 0.18);
      const e3 = P(0.13 * side, 0.035, 0.16);
      const e4 = P(0.04 * side, -0.01, 0.20);

      redCtx.beginPath();
      redCtx.moveTo(e1.x, e1.y);
      redCtx.lineTo(e2.x, e2.y);
      redCtx.lineTo(e3.x, e3.y);
      redCtx.lineTo(e4.x, e4.y);
      redCtx.closePath();
      redCtx.fillStyle = 'rgba(255, 30, 15, 1)';
      redCtx.fill();

      const midX = (e1.x + e2.x + e3.x + e4.x) / 4;
      const midY = (e1.y + e2.y + e3.y + e4.y) / 4;

      // Mouse tracking pupils!
      let pupilDx = 0, pupilDy = 0;
      if (this.pointer) {
        pupilDx = clamp((this.pointer.x - this.W * 0.5) / (this.W * 0.5) * 4, -3.2, 3.2);
        pupilDy = clamp((this.pointer.y - this.H * 0.5) / (this.H * 0.5) * 3, -2.5, 2.5);
      }
      redCtx.beginPath();
      redCtx.arc(midX + pupilDx, midY + pupilDy, 3.2, 0, Math.PI * 2);
      redCtx.fillStyle = 'rgba(255, 240, 200, 1)';
      redCtx.fill();

      this.eyeScreenCoords.push([midX / mw * this.W, midY / mh * this.H]);
    }

    redCtx.beginPath();
    redCtx.moveTo(mTopL.x, mTopL.y);
    redCtx.quadraticCurveTo(mTopM.x, mTopM.y, mTopR.x, mTopR.y);
    redCtx.quadraticCurveTo(mBotM.x, mBotM.y, mBotL.x, mBotL.y);
    redCtx.closePath();
    redCtx.strokeStyle = 'rgba(255, 35, 15, 0.85)';
    redCtx.lineWidth = 2.5;
    redCtx.stroke();
  }

  // ------------------------------------------------------------- DRAWING --
  loop(now) {
    if (!this.running) return;
    this.frame++;
    this.drawFrame(now - this.t0);
    this.raf = requestAnimationFrame(this.loop);
  }

  drawFrame(t) {
    const { ctx, W, H, mw, mh, cols, rows, cw, ch } = this;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    if (this.exiting) {
      this.drawStatic();
      return;
    }

    if (this.frame % 6 === 0) this.refreshEnterGlyphs();

    const rainP = clamp(t / T_RAIN, 0, 1);
    const faceP = clamp((t - T_RAIN) / T_FACE, 0, 1);
    const faceE = faceP * faceP * (3 - 2 * faceP);

    // Smooth head tilt interpolation
    this.yaw += (this.targetYaw - this.yaw) * 0.08;
    this.pitch += (this.targetPitch - this.pitch) * 0.08;

    // Organic breathing
    const breath = Math.sin(t * 0.0024) * 0.018;

    const portrait = H > W * 1.1 || W < 760;
    const cx = portrait ? mw * 0.5 : mw * 0.66;
    const cy = portrait ? mh * 0.30 : mh * 0.48;
    const scaleVal = (portrait ? mh * 0.58 : mh * 0.88) * (1 + breath);

    // Natural lifelike sway + mouse reactivity
    if (this.pointer) {
      this.targetYaw = ((this.pointer.x - W * 0.5) / (W * 0.5)) * 0.52;
      this.targetPitch = ((this.pointer.y - H * 0.5) / (H * 0.5)) * 0.38;
    } else {
      this.targetYaw = Math.sin(t * 0.0012) * 0.16;
      this.targetPitch = Math.cos(t * 0.0016) * 0.08;
    }

    // Smooth head tilt interpolation
    this.yaw += (this.targetYaw - this.yaw) * 0.08;
    this.pitch += (this.targetPitch - this.pitch) * 0.08;

    // Render 3D Oni Mask to offscreen buffers
    this.render3DOniMask(this.yaw, this.pitch + breath, cx, cy, scaleVal);

    const fd = this.offCtx.getImageData(0, 0, mw, mh).data;
    const rd = this.redCtx.getImageData(0, 0, mw, mh).data;

    ctx.font = this.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const mDistSq = 180 * 180;
    const pX = this.pointer ? this.pointer.x : -999;
    const pY = this.pointer ? this.pointer.y : -999;

    // Render Matrix Glyphs with 3D Depth & Mouse Reactivity
    for (let r = 0; r < rows; r++) {
      const py = Math.min(mh - 1, Math.floor((r * ch / H) * mh));
      for (let c = 0; c < cols; c++) {
        // Rain front gating during initial boot
        if (rainP < 1) {
          const prog = clamp(rainP * 1.4 - this.colDelay[c] * 0.4, 0, 1);
          if (r > Math.floor(prog * rows)) continue;
        }

        const px = Math.min(mw - 1, Math.floor((c * cw / W) * mw));
        const idx = (py * mw + px) * 4;

        const maskB = fd[idx] / 255;
        const redB = rd[idx] / 255;

        const x = c * cw + cw / 2;
        const y = r * ch + ch / 2;

        const i = r * cols + c;
        let glyph = GLYPHS[this.chars[i]];

        // Base brightness: blended between background matrix and 3D Oni mask with high contrast
        let b = 0.42 * this.jitter[i];
        if (faceE > 0) {
          const maskContrast = maskB < 0.18 ? maskB * 0.25 : (maskB > 0.65 ? Math.min(1, maskB * 1.15) : maskB);
          b = b * (1 - faceE) + maskContrast * (0.8 + 0.2 * this.jitter[i]) * faceE;
        }

        // Mouse proximity ripple disturbance
        const dx = x - pX;
        const dy = y - pY;
        const distSq = dx * dx + dy * dy;

        if (distSq < mDistSq) {
          const prox = 1 - Math.sqrt(distSq) / 180;
          b = Math.min(1, b + prox * 0.45);
          if (Math.random() < prox * 0.35) {
            this.chars[i] = randGlyph();
            glyph = GLYPHS[this.chars[i]];
          }
        }

        if (redB > 0.22 && faceE > 0.1) {
          const redVal = level(redB * faceE * (0.8 + 0.2 * Math.sin(t * 0.005)));
          ctx.fillStyle = this.redPalette[redVal];
          ctx.fillText(glyph, x, y);
        } else {
          ctx.fillStyle = this.inkPalette[level(b)];
          ctx.fillText(glyph, x, y);
        }
      }
    }


    // Occasional glyph shimmer
    if (!this.reduced) {
      const count = Math.max(3, Math.round(this.chars.length * 0.003));
      for (let k = 0; k < count; k++) {
        this.chars[randInt(this.chars.length)] = randGlyph();
      }
    }

    // Eye glow lighting
    if (faceE > 0.2 && this.eyeScreenCoords) {
      ctx.globalCompositeOperation = 'lighter';
      for (const [ex, ey] of this.eyeScreenCoords) {
        const r = 60;
        const grad = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
        grad.addColorStop(0, `rgba(255, 40, 20, ${(0.4 * faceE).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 40, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(ex - r, ey - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // Reactive Cyber-Worms (tracking mouse cursor & crawling mask)
    if (faceE > 0.5 && !this.reduced) {
      this.updateWorms(t, faceE);
    }

    // Mouse flashlight aura
    if (this.pointer && !this.reduced) {
      const r = 160;
      const grad = ctx.createRadialGradient(pX, pY, 0, pX, pY, r);
      grad.addColorStop(0, 'rgba(57, 211, 83, 0.22)');
      grad.addColorStop(0.5, 'rgba(57, 211, 83, 0.08)');
      grad.addColorStop(1, 'rgba(57, 211, 83, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = grad;
      ctx.fillRect(pX - r, pY - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    }

    if (faceE >= 0.85 && !this.readyShown) {
      this.readyShown = true;
      this.section.classList.add('is-ready');
      if (this.titleScramble && !this.reduced) {
        this.scramble(this.titleScramble, this.titleScramble.dataset.text || this.titleScramble.textContent, 800);
      }
    }
  }

  // ------------------------------------------------------ REACTIVE WORMS --
  spawnWorm() {
    const { W, H } = this;
    let x, y, ang;
    if (this.pointer && Math.random() < 0.6) {
      // Spawn near cursor perimeter
      const rad = 200 + Math.random() * 150;
      const a = Math.random() * Math.PI * 2;
      x = clamp(this.pointer.x + Math.cos(a) * rad, 0, W);
      y = clamp(this.pointer.y + Math.sin(a) * rad, 0, H);
      ang = Math.atan2(this.pointer.y - y, this.pointer.x - x);
    } else {
      const edge = randInt(4);
      x = edge === 1 ? W : edge === 3 ? 0 : Math.random() * W;
      y = edge === 2 ? H : edge === 0 ? 0 : Math.random() * H;
      ang = Math.random() * Math.PI * 2;
    }
    this.worms.push({
      x, y, ang,
      speed: 0.45 + Math.random() * 0.35,
      acc: 0,
      len: 20 + randInt(22),
      phase: Math.random() * 10,
      segs: [],
      life: 0,
    });
  }

  updateWorms(t, e) {
    const { ctx, W, H, cw, ch } = this;
    if (t > this.nextWorm && this.worms.length < 5) {
      this.spawnWorm();
      this.nextWorm = t + 1000 + Math.random() * 1800;
    }

    this.worms = this.worms.filter((w) => {
      w.acc += w.speed;
      while (w.acc >= 1) {
        w.acc -= 1;
        w.life++;

        // Steer towards pointer if mouse is active!
        if (this.pointer) {
          const targetAng = Math.atan2(this.pointer.y - w.y, this.pointer.x - w.x);
          let diff = targetAng - w.ang;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          w.ang += diff * 0.08 + (Math.random() - 0.5) * 0.4;
        } else {
          w.ang += (Math.random() - 0.5) * 0.6 + Math.sin(t * 0.003 + w.phase) * 0.15;
        }

        w.x += Math.cos(w.ang) * cw * 1.1;
        w.y += Math.sin(w.ang) * ch * 0.9;
        const c = Math.floor(w.x / cw);
        const r = Math.floor(w.y / ch);
        const last = w.segs[w.segs.length - 1];
        if (!last || last.c !== c || last.r !== r) w.segs.push({ c, r, g: randGlyph() });
        if (w.segs.length > w.len) w.segs.shift();
      }

      const n = w.segs.length;
      w.segs.forEach((sg, k) => {
        const x = sg.c * cw;
        const y = sg.r * ch;
        ctx.fillStyle = '#000';
        ctx.fillRect(x, y, cw, ch);
        ctx.fillStyle = this.redPalette[level(((k + 1) / n) * e)];
        ctx.fillText(GLYPHS[sg.g], x + cw / 2, y + ch / 2);
      });

      const m = 4 * ch;
      const out = w.x < -m || w.x > W + m || w.y < -m || w.y > H + m;
      return !(out && w.life > 20) && w.life < 1000;
    });
  }

  drawStatic() {
    const { ctx, W, H, noiseImg } = this;
    const d = noiseImg.data;
    for (let k = 0; k < d.length; k += 4) {
      const v = Math.random() * 255;
      d[k] = v * 0.42;
      d[k + 1] = v * 0.92;
      d[k + 2] = v * 0.52;
      d[k + 3] = 255;
    }
    this.noiseCtx.putImageData(noiseImg, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.noise, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
  }
}
