/**
 * मुट्ठी POLICE — Glyph Demon Intro
 *
 * A full-screen wall of glyphs that boots like an infected terminal (glyph rain),
 * resolves into a horned demon face drawn purely by glyph brightness, sends red
 * glyph worms crawling across the CRT, and collapses like a tube TV on ENTER.
 *
 * Inspired by shvgvn.com's intro, re-inked in Mutthi Police green.
 * Pure Canvas 2D — zero dependencies, works on file:// and http://.
 */

import { storage } from './storage.js';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/\\|=+-*#$%&@!?;:~^';
const INK = [57, 211, 83];     // #39d353 — Mutthi green
const INK_HOT = [214, 255, 220];
const RED = [255, 52, 36];     // demon eyes / grin / worms
const RED_HOT = [255, 196, 160];
const LEVELS = 24;

const T_RAIN = 1700;           // ms: glyphs pour down and fill the wall
const T_FACE = 1300;           // ms: demon face resolves out of the wall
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
const gray = (b) => {
  const v = Math.round(clamp(b, 0, 1) * 255);
  return `rgb(${v},${v},${v})`;
};

function buildPalette(base, hot) {
  const out = [];
  for (let i = 0; i < LEVELS; i++) {
    const b = i / (LEVELS - 1);
    const heat = clamp((b - 0.7) / 0.3, 0, 1);
    const r = Math.round(base[0] + (hot[0] - base[0]) * heat);
    const g = Math.round(base[1] + (hot[1] - base[1]) * heat);
    const bl = Math.round(base[2] + (hot[2] - base[2]) * heat);
    out.push(`rgba(${r},${g},${bl},${(0.05 + 0.95 * b).toFixed(3)})`);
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
    this.pointer = null;
    this.worms = [];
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

    this.stage.parentElement.addEventListener('pointermove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    this.stage.parentElement.addEventListener('pointerleave', () => { this.pointer = null; });

    // Click anywhere on the wall during boot = skip straight to the demon.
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

    // Re-rasterise once web fonts land so glyph metrics are right.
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
      // Storage unavailable — keep static defaults.
    }
  }

  scramble(el, finalText, duration = 420) {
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

    const ch = clamp(Math.min(W, H) * 0.0186, 10, 19);
    const cw = ch * 0.6;
    const cols = Math.ceil(W / cw);
    const rows = Math.ceil(H / ch);
    Object.assign(this, { cw, ch, cols, rows });
    this.font = `700 ${Math.round(ch * 0.86)}px "JetBrains Mono", ui-monospace, Consolas, monospace`;

    const n = cols * rows;
    this.chars = new Uint8Array(n);
    this.jitter = new Float32Array(n);
    for (let r = 0; r < rows; r++) {
      const rowGain = 0.8 + Math.random() * 0.32; // horizontal banding like the CRT in the reference
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        this.chars[i] = randGlyph();
        this.jitter[i] = rowGain * (0.78 + Math.random() * 0.38);
      }
    }

    // Rain front: columns move in jagged blocks rather than individually.
    this.colDelay = new Float32Array(cols);
    for (let c = 0; c < cols;) {
      const block = 3 + randInt(9);
      const d = Math.random();
      for (let k = 0; k < block && c < cols; k++, c++) this.colDelay[c] = clamp(d + (Math.random() - 0.5) * 0.08, 0, 1);
    }

    this.buildMasks();
    this.plainLv = new Uint8Array(n);
    this.faceLv = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      this.plainLv[i] = level(0.5 * this.jitter[i]);
      this.faceLv[i] = level(this.faceMask[i] * this.jitter[i]);
    }
    this.plain = this.makeWall(this.plainLv);
    this.face = this.makeWall(this.faceLv);

    // Low-res buffer for the CRT static on exit.
    this.noise = document.createElement('canvas');
    this.noise.width = Math.ceil(W / 3);
    this.noise.height = Math.ceil(H / 3);
    this.noiseCtx = this.noise.getContext('2d');
    this.noiseImg = this.noiseCtx.createImageData(this.noise.width, this.noise.height);
  }

  makeWall(levels) {
    const wall = document.createElement('canvas');
    wall.width = this.canvas.width;
    wall.height = this.canvas.height;
    const g = wall.getContext('2d');
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = '#000';
    g.fillRect(0, 0, this.W, this.H);
    g.font = this.font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const { cols, cw, ch } = this;
    for (let i = 0; i < levels.length; i++) {
      g.fillStyle = this.inkPalette[levels[i]];
      g.fillText(GLYPHS[this.chars[i]], (i % cols) * cw + cw / 2, Math.floor(i / cols) * ch + ch / 2);
    }
    wall._g = g;
    return wall;
  }

  // Paint the demon as a grayscale brightness field, then sample it per glyph cell.
  buildMasks() {
    const { W, H, cols, rows, cw, ch } = this;
    const S = 4;
    const mw = Math.ceil(W / S);
    const mh = Math.ceil(H / S);
    const portrait = H > W * 1.1 || W < 760;

    const cxPx = portrait ? W * 0.5 : W * 0.61;
    const cyPx = portrait ? H * 0.30 : H * 0.52;
    const sPx = portrait ? Math.min(H * 0.44, W * 0.92) : Math.min(H * 0.88, W * 0.56);
    this.faceGeom = { cx: cxPx, cy: cyPx, s: sPx };
    this.eyes = [-1, 1].map((side) => [cxPx + side * 0.1 * sPx, cyPx - 0.01 * sPx]);

    const face = document.createElement('canvas');
    face.width = mw;
    face.height = mh;
    const g = face.getContext('2d');
    const s = sPx / S;
    const blurPx = (k) => `blur(${Math.max(0.5, s * k).toFixed(2)}px)`;

    const headPath = () => {
      g.beginPath();
      g.moveTo(-0.2, -0.3);
      g.bezierCurveTo(-0.12, -0.42, 0.12, -0.42, 0.2, -0.3);
      g.bezierCurveTo(0.26, -0.18, 0.25, -0.02, 0.22, 0.08);
      g.bezierCurveTo(0.19, 0.24, 0.1, 0.42, 0, 0.47);
      g.bezierCurveTo(-0.1, 0.42, -0.19, 0.24, -0.22, 0.08);
      g.bezierCurveTo(-0.25, -0.02, -0.26, -0.18, -0.2, -0.3);
      g.closePath();
    };
    const hornPath = (side) => {
      g.beginPath();
      g.moveTo(0.07 * side, -0.36);
      g.bezierCurveTo(0.13 * side, -0.5, 0.12 * side, -0.66, 0.2 * side, -0.8);
      g.bezierCurveTo(0.36 * side, -0.62, 0.32 * side, -0.4, 0.21 * side, -0.28);
      g.closePath();
    };
    const ellipse = (x, y, rx, ry, rot, b) => {
      g.fillStyle = gray(b);
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fill();
    };

    // Wall background
    g.fillStyle = gray(0.52);
    g.fillRect(0, 0, mw, mh);

    g.save();
    g.translate(cxPx / S, cyPx / S);
    g.scale(s, s);

    // Dark halo separating the silhouette from the wall
    g.filter = blurPx(0.05);
    g.fillStyle = gray(0.08);
    g.save();
    g.scale(1.07, 1.05);
    headPath(); g.fill();
    hornPath(-1); g.fill();
    hornPath(1); g.fill();
    g.restore();

    g.filter = blurPx(0.008);

    // Horns — brightest forms, lit from the outside edge
    for (const side of [-1, 1]) {
      const grad = g.createLinearGradient(0.1 * side, 0, 0.32 * side, 0);
      grad.addColorStop(0, gray(0.5));
      grad.addColorStop(1, gray(1));
      g.fillStyle = grad;
      hornPath(side);
      g.fill();
    }

    // Head volume
    const headGrad = g.createRadialGradient(0, -0.08, 0.02, 0, -0.02, 0.44);
    headGrad.addColorStop(0, gray(0.68));
    headGrad.addColorStop(0.6, gray(0.48));
    headGrad.addColorStop(1, gray(0.2));
    g.fillStyle = headGrad;
    headPath();
    g.fill();

    // Forehead crease
    g.strokeStyle = gray(0.28);
    g.lineCap = 'round';
    g.lineWidth = 0.016;
    g.beginPath(); g.moveTo(0, -0.3); g.lineTo(0, -0.12); g.stroke();

    g.filter = blurPx(0.02);
    for (const side of [-1, 1]) {
      ellipse(0.14 * side, 0.11, 0.07, 0.04, 0, 0.78);   // cheekbone highlight
      ellipse(0.12 * side, 0.21, 0.05, 0.06, 0, 0.24);   // cheek hollow
    }

    g.filter = blurPx(0.008);
    for (const side of [-1, 1]) {
      // Angry brow ridge — high outside, low at the bridge
      g.strokeStyle = gray(0.94);
      g.lineWidth = 0.045;
      g.beginPath();
      g.moveTo(0.21 * side, -0.14);
      g.quadraticCurveTo(0.12 * side, -0.13, 0.03 * side, -0.05);
      g.stroke();
      // Eye socket
      ellipse(0.1 * side, -0.01, 0.085, 0.05, -0.3 * side, 0.04);
      // Nostril
      ellipse(0.026 * side, 0.135, 0.017, 0.012, 0, 0.1);
    }

    // Nose bridge highlight
    g.strokeStyle = gray(0.8);
    g.lineWidth = 0.03;
    g.beginPath(); g.moveTo(0, -0.04); g.lineTo(0, 0.1); g.stroke();

    // Grin cavity
    g.fillStyle = gray(0.05);
    g.beginPath();
    g.moveTo(-0.17, 0.22);
    g.quadraticCurveTo(0, 0.4, 0.17, 0.22);
    g.quadraticCurveTo(0, 0.3, -0.17, 0.22);
    g.fill();

    // Chin highlight
    ellipse(0, 0.405, 0.05, 0.022, 0, 0.72);
    g.restore();

    // Red layer: glowing eyes + grin
    const red = document.createElement('canvas');
    red.width = mw;
    red.height = mh;
    const rg = red.getContext('2d');
    rg.fillStyle = '#000';
    rg.fillRect(0, 0, mw, mh);
    rg.save();
    rg.translate(cxPx / S, cyPx / S);
    rg.scale(s, s);
    rg.fillStyle = '#fff';
    rg.strokeStyle = '#fff';
    rg.lineCap = 'round';
    for (const side of [-1, 1]) {
      rg.beginPath();
      rg.ellipse(0.1 * side, -0.01, 0.058, 0.024, -0.3 * side, 0, Math.PI * 2);
      rg.fill();
      rg.lineWidth = 0.022;
      rg.beginPath();
      rg.moveTo(0.16 * side, 0.215);
      rg.lineTo(0.195 * side, 0.175);
      rg.stroke();
    }
    rg.lineWidth = 0.028;
    rg.beginPath();
    rg.moveTo(-0.16, 0.215);
    rg.quadraticCurveTo(0, 0.37, 0.16, 0.215);
    rg.stroke();
    rg.restore();

    const fd = g.getImageData(0, 0, mw, mh).data;
    const rd = rg.getImageData(0, 0, mw, mh).data;
    const n = cols * rows;
    this.faceMask = new Float32Array(n);
    this.redCells = [];
    for (let r = 0; r < rows; r++) {
      const py = Math.min(mh - 1, Math.floor(((r + 0.5) * ch) / S));
      for (let c = 0; c < cols; c++) {
        const px = Math.min(mw - 1, Math.floor(((c + 0.5) * cw) / S));
        const k = (py * mw + px) * 4;
        const i = r * cols + c;
        this.faceMask[i] = fd[k] / 255;
        const a = rd[k] / 255;
        if (a > 0.25) this.redCells.push({ i, a });
      }
    }
  }

  // ------------------------------------------------------------- DRAWING --
  loop(now) {
    if (!this.running) return;
    this.frame++;
    this.drawFrame(now - this.t0);
    this.raf = requestAnimationFrame(this.loop);
  }

  drawFrame(t) {
    const { ctx, W, H } = this;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    if (this.exiting) {
      this.drawStatic();
      return;
    }

    if (!this.reduced) this.mutate();
    if (this.frame % 6 === 0) this.refreshEnterGlyphs();

    const rainP = clamp(t / T_RAIN, 0, 1);
    const faceP = clamp((t - T_RAIN) / T_FACE, 0, 1);
    const faceE = faceP * faceP * (3 - 2 * faceP);

    if (rainP < 1) {
      this.drawRain(rainP);
    } else {
      if (faceE < 1) ctx.drawImage(this.plain, 0, 0, W, H);
      if (faceE > 0) {
        // Occasional tube flicker once the demon is up
        ctx.globalAlpha = faceE * (faceE >= 1 && Math.random() < 0.012 ? 0.82 : 1);
        ctx.drawImage(this.face, 0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }

    ctx.font = this.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (faceE > 0) {
      this.drawDemonFire(t, faceE);
      if (!this.reduced) this.updateWorms(t, faceE);
    }

    if (this.pointer && !this.reduced) {
      const { x, y } = this.pointer;
      const r = 150;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(57,211,83,0.16)');
      grad.addColorStop(1, 'rgba(57,211,83,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = grad;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
    }

    if (faceE >= 0.85 && !this.readyShown) {
      this.readyShown = true;
      this.section.classList.add('is-ready');
      if (this.titleScramble && !this.reduced) {
        this.scramble(this.titleScramble, this.titleScramble.dataset.text || this.titleScramble.textContent, 900);
      }
    }
  }

  // Swap a few glyphs per frame in both walls so the screen never sits still.
  mutate() {
    const { cols, cw, ch } = this;
    const count = Math.max(4, Math.round(this.chars.length * 0.004));
    for (let k = 0; k < count; k++) {
      const i = randInt(this.chars.length);
      this.chars[i] = randGlyph();
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;
      for (const [wall, lv] of [[this.plain, this.plainLv], [this.face, this.faceLv]]) {
        const g = wall._g;
        g.fillStyle = '#000';
        g.fillRect(x, y, cw, ch);
        g.fillStyle = this.inkPalette[lv[i]];
        g.fillText(GLYPHS[this.chars[i]], x + cw / 2, y + ch / 2);
      }
    }
  }

  drawRain(p) {
    const { ctx, cols, rows, cw, ch, dpr } = this;
    ctx.font = this.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let c = 0; c < cols; c++) {
      const prog = clamp(p * 1.4 - this.colDelay[c] * 0.4, 0, 1);
      const shown = Math.floor(prog * rows);
      if (shown <= 0) continue;
      const sx = Math.floor(c * cw * dpr);
      const sw = Math.ceil(cw * dpr) + 1;
      const sh = Math.ceil(shown * ch * dpr);
      ctx.drawImage(this.plain, sx, 0, sw, sh, sx / dpr, 0, sw / dpr, sh / dpr);
      if (shown < rows) {
        ctx.fillStyle = this.inkPalette[LEVELS - 1];
        ctx.fillText(GLYPHS[randGlyph()], c * cw + cw / 2, shown * ch + ch / 2);
      }
    }
  }

  drawDemonFire(t, e) {
    const { ctx, cols, cw, ch } = this;
    const flick = Math.random() < 0.03 ? 0.55 : 1;
    const pulse = (0.74 + 0.26 * Math.sin(t * 0.0042)) * flick;

    ctx.globalCompositeOperation = 'lighter';
    const r = this.faceGeom.s * 0.12;
    for (const [ex, ey] of this.eyes) {
      const grad = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
      grad.addColorStop(0, `rgba(255,48,30,${(0.5 * e * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255,48,30,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(ex - r, ey - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    for (const { i, a } of this.redCells) {
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;
      ctx.fillStyle = '#000';
      ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = this.redPalette[level(a * e * pulse)];
      ctx.fillText(GLYPHS[this.chars[i]], x + cw / 2, y + ch / 2);
    }
  }

  spawnWorm() {
    const { W, H, faceGeom: f } = this;
    let x, y, ang;
    if (Math.random() < 0.5) {
      // Crawl out of a horn tip
      const side = Math.random() < 0.5 ? -1 : 1;
      x = clamp(f.cx + side * 0.2 * f.s, 0, W);
      y = clamp(f.cy - 0.78 * f.s, 0, H);
      ang = Math.PI / 2 + side * (0.4 + Math.random() * 0.6);
    } else {
      // Slither in from a screen edge
      const edge = randInt(4);
      x = edge === 1 ? W : edge === 3 ? 0 : Math.random() * W;
      y = edge === 2 ? H : edge === 0 ? 0 : Math.random() * H;
      ang = Math.atan2(f.cy - y, f.cx - x) + (Math.random() - 0.5) * 1.2;
    }
    this.worms.push({
      x, y, ang,
      speed: 0.35 + Math.random() * 0.3,
      acc: 0,
      len: 18 + randInt(18),
      phase: Math.random() * 10,
      segs: [],
      life: 0,
    });
  }

  updateWorms(t, e) {
    const { ctx, W, H, cw, ch } = this;
    if (e >= 1 && t > this.nextWorm && this.worms.length < 4) {
      this.spawnWorm();
      this.nextWorm = t + 1200 + Math.random() * 2200;
    }

    this.worms = this.worms.filter((w) => {
      w.acc += w.speed;
      while (w.acc >= 1) {
        w.acc -= 1;
        w.life++;
        w.ang += (Math.random() - 0.5) * 0.7 + Math.sin(t * 0.002 + w.phase) * 0.18;
        w.x += Math.cos(w.ang) * cw * 1.05;
        w.y += Math.sin(w.ang) * ch * 0.85;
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
      return !(out && w.life > 20) && w.life < 900;
    });
  }

  drawStatic() {
    const { ctx, W, H, noiseImg } = this;
    const d = noiseImg.data;
    for (let k = 0; k < d.length; k += 4) {
      const v = Math.random() * 255;
      d[k] = v * 0.42;
      d[k + 1] = v * 0.9;
      d[k + 2] = v * 0.5;
      d[k + 3] = 255;
    }
    this.noiseCtx.putImageData(noiseImg, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.noise, 0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
  }
}
