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

function buildPalette(base, hot, isRed = false) {
  const out = [];
  const shadow = isRed ? [95, 10, 8] : [14, 62, 25];
  for (let i = 0; i < LEVELS; i++) {
    const b = i / (LEVELS - 1);
    const mid = clamp(b / 0.68, 0, 1);
    const heat = clamp((b - 0.76) / 0.24, 0, 1);
    const r0 = shadow[0] + (base[0] - shadow[0]) * mid;
    const g0 = shadow[1] + (base[1] - shadow[1]) * mid;
    const b0 = shadow[2] + (base[2] - shadow[2]) * mid;
    const r = Math.round(r0 + (hot[0] - r0) * heat);
    const g = Math.round(g0 + (hot[1] - g0) * heat);
    const bl = Math.round(b0 + (hot[2] - b0) * heat);
    // Floor alpha so there are ZERO dead black holes — seamless glowing wall
    const alpha = isRed ? (0.35 + 0.65 * b) : (0.28 + 0.72 * b);
    out.push(`rgba(${r},${g},${bl},${alpha.toFixed(3)})`);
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
    this.mw = 400;
    this.mh = 225;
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

    this.inkPalette = buildPalette(INK, INK_HOT, false);
    this.redPalette = buildPalette(RED, RED_HOT, true);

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

    // Window-level mouse & touch tracking for smooth responsive head tilt & laser tracking
    const updatePointer = (clientX, clientY) => {
      if (!this.running) return;
      const rect = this.stage ? this.stage.getBoundingClientRect() : { left: 0, top: 0 };
      this.pointer = { x: clientX - rect.left, y: clientY - rect.top };
      const W = this.W || window.innerWidth, H = this.H || window.innerHeight;
      this.targetYaw = clamp(((this.pointer.x - W * 0.5) / (W * 0.5)) * 0.25, -0.25, 0.25);
      this.targetPitch = clamp(((this.pointer.y - H * 0.5) / (H * 0.5)) * 0.20, -0.20, 0.20);
    };

    window.addEventListener('pointermove', (e) => {
      updatePointer(e.clientX, e.clientY);
    });

    window.addEventListener('pointerdown', (e) => {
      updatePointer(e.clientX, e.clientY);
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
      this.app.navigateTo('hub');
      this.app.showToast('Through the breach — select a protocol portal.', 'success');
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
    // 6 perspective-scaled font buckets so protruding 3D mask ridges physically enlarge toward the camera
    const scales = [0.84, 0.92, 1.02, 1.14, 1.28, 1.44];
    this.fonts = scales.map((s, idx) => {
      const weight = idx >= 4 ? 800 : 700;
      return `${weight} ${Math.max(9, Math.round(ch * 0.88 * s))}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
    });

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

    // 1/4-res offscreen phosphor bloom buffer for lush 3D CRT glow
    this.bloomCanvas = document.createElement('canvas');
    this.bloomCanvas.width = Math.max(1, Math.ceil(W / 4));
    this.bloomCanvas.height = Math.max(1, Math.ceil(H / 4));
    this.bloomCtx = this.bloomCanvas.getContext('2d');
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

  renderSamuraiKabutoOniMask(yawVal, pitchVal, cx, cy, scaleVal, mouseX, mouseY) {
    const { mw, mh, offCtx, redCtx, W, H } = this;
    const cyaw = Math.cos(yawVal), syaw = Math.sin(yawVal);
    const cpitch = Math.cos(pitchVal), spitch = Math.sin(pitchVal);
    const P = (x, y, z) => this.project3D(x, y, z, cx, cy, scaleVal, cyaw, syaw, cpitch, spitch);

    // Pure 3D heightfield: 0 = flat seamless wall, 255 = highest protruding 3D relief
    offCtx.fillStyle = '#000';
    offCtx.fillRect(0, 0, mw, mh);
    redCtx.fillStyle = '#000';
    redCtx.fillRect(0, 0, mw, mh);

    // Mouse-reactive light vector for eye pupils
    const lightDx = (mouseX - (cx / mw * W)) / W;
    const lightDy = (mouseY - (cy / mh * H)) / H;
    const lightDist = Math.sqrt(lightDx * lightDx + lightDy * lightDy) + 0.1;
    const lx = lightDx / lightDist;
    const ly = lightDy / lightDist;

    // Smooth sculpted bevel blur so 3D surface normals slope organically out of the code wall
    offCtx.filter = 'blur(4.5px)';

    // 0. BROAD CONVEX 3D BULGE BASE (makes the entire Shogun warlord head swell forward out of the wall!)
    const bulgeCenter = P(0, 0.02, 0.25);
    const bulgeR = scaleVal * 0.68;
    const bulgeGrad = offCtx.createRadialGradient(
      bulgeCenter.x, bulgeCenter.y, bulgeR * 0.08,
      bulgeCenter.x, bulgeCenter.y, bulgeR
    );
    bulgeGrad.addColorStop(0, 'rgba(150, 150, 150, 1)');
    bulgeGrad.addColorStop(0.54, 'rgba(92, 92, 92, 0.90)');
    bulgeGrad.addColorStop(0.84, 'rgba(30, 30, 30, 0.50)');
    bulgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    offCtx.fillStyle = bulgeGrad;
    offCtx.beginPath();
    offCtx.arc(bulgeCenter.x, bulgeCenter.y, bulgeR, 0, Math.PI * 2);
    offCtx.fill();

    offCtx.filter = 'blur(3.0px)';

    // 1. O-SODE (Heavy Armored Shogun Shoulder Pauldrons anchoring the warlord silhouette)
    for (const side of [-1, 1]) {
      const sode = [
        P(0.20 * side, 0.46, 0.16),
        P(0.56 * side, 0.44, 0.14),
        P(0.74 * side, 0.66, 0.12),
        P(0.32 * side, 0.72, 0.15)
      ];
      offCtx.beginPath();
      sode.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(145, 145, 145, 0.92)';
      offCtx.fill();

      // Lamellar armor ridges across shoulders
      [0.52, 0.60].forEach((sy) => {
        const a = P(0.28 * side, sy, 0.16);
        const b = P(0.66 * side, sy + 0.03, 0.13);
        offCtx.beginPath();
        offCtx.moveTo(a.x, a.y);
        offCtx.lineTo(b.x, b.y);
        offCtx.strokeStyle = 'rgba(215, 215, 215, 0.85)';
        offCtx.lineWidth = 2.6;
        offCtx.stroke();
      });
    }

    // 2. SHIKORO (Iconic Wide Tiered Flared Kabuto Neck Guards — Signature Shadow Fight 2 Shogun Silhouette!)
    for (const side of [-1, 1]) {
      const tiers = [
        { yTop: -0.08, yBot: 0.06, xIn: 0.28, xOut: 0.46, z: 0.19, val: 175 },
        { yTop: 0.05,  yBot: 0.20, xIn: 0.27, xOut: 0.54, z: 0.18, val: 185 },
        { yTop: 0.19,  yBot: 0.34, xIn: 0.25, xOut: 0.61, z: 0.17, val: 195 },
        { yTop: 0.33,  yBot: 0.45, xIn: 0.22, xOut: 0.66, z: 0.16, val: 170 },
      ];
      tiers.forEach((tr) => {
        const pts = [
          P(tr.xIn * side, tr.yTop, tr.z + 0.03),
          P(tr.xOut * side, tr.yTop + 0.04, tr.z),
          P((tr.xOut + 0.04) * side, tr.yBot, tr.z - 0.01),
          P(tr.xIn * side, tr.yBot - 0.02, tr.z + 0.02),
        ];
        offCtx.beginPath();
        pts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
        offCtx.closePath();
        offCtx.fillStyle = `rgba(${tr.val}, ${tr.val}, ${tr.val}, 0.96)`;
        offCtx.fill();

        // Crisp bevel ridge along bottom edge of each Shikoro plate
        offCtx.beginPath();
        offCtx.moveTo(pts[3].x, pts[3].y);
        offCtx.lineTo(pts[2].x, pts[2].y);
        offCtx.strokeStyle = 'rgba(235, 235, 235, 0.78)';
        offCtx.lineWidth = 2.0;
        offCtx.stroke();
      });
    }

    // 3. SHOGUN KABUTO DOME (Hachi - Broad Rounded Armored Helmet Bowl)
    const domeCenter = P(0, -0.32, 0.22);
    const domeGrad = offCtx.createRadialGradient(
      domeCenter.x, domeCenter.y - 6, 5,
      domeCenter.x, domeCenter.y, scaleVal * 0.44
    );
    domeGrad.addColorStop(0, 'rgba(220, 220, 220, 1)');
    domeGrad.addColorStop(0.55, 'rgba(155, 155, 155, 1)');
    domeGrad.addColorStop(0.88, 'rgba(80, 80, 80, 1)');
    domeGrad.addColorStop(1, 'rgba(20, 20, 20, 1)');
    offCtx.fillStyle = domeGrad;
    offCtx.beginPath();
    const domePts = [
      P(0, -0.54, 0.24), P(0.20, -0.50, 0.24), P(0.35, -0.34, 0.22), P(0.38, -0.14, 0.23),
      P(0.24, -0.10, 0.28), P(0, -0.07, 0.34), P(-0.24, -0.10, 0.28),
      P(-0.38, -0.14, 0.23), P(-0.35, -0.34, 0.22), P(-0.20, -0.50, 0.24)
    ];
    domePts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fill();

    // Suji-Bachi Helmet Ribs
    [-0.18, -0.09, 0, 0.09, 0.18].forEach(rx => {
      const p1 = P(rx * 0.85, -0.52, 0.24);
      const p2 = P(rx * 1.35, -0.13, 0.28);
      offCtx.beginPath();
      offCtx.moveTo(p1.x, p1.y);
      offCtx.lineTo(p2.x, p2.y);
      offCtx.strokeStyle = 'rgba(245, 245, 245, 0.85)';
      offCtx.lineWidth = 2.4;
      offCtx.stroke();
    });

    // 4. FUKIKAESHI (Turned-Back Armored Ear/Temple Wings)
    for (const side of [-1, 1]) {
      const wingPts = [
        P(0.30 * side, -0.22, 0.26), P(0.49 * side, -0.24, 0.22),
        P(0.51 * side, -0.04, 0.20), P(0.33 * side, -0.02, 0.26)
      ];
      offCtx.beginPath();
      wingPts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(205, 205, 205, 1)';
      offCtx.fill();
    }

    // 5. SHARP V-ANGLED BROW VISOR (Mabisashi — Furious Shogun Chevron Over the Eyes!)
    offCtx.beginPath();
    const visorPts = [
      P(-0.34, -0.19, 0.28), P(-0.16, -0.16, 0.34), P(0, -0.11, 0.40),
      P(0.16, -0.16, 0.34), P(0.34, -0.19, 0.28),
      P(0.32, -0.12, 0.31), P(0.15, -0.09, 0.36), P(0, -0.04, 0.42),
      P(-0.15, -0.09, 0.36), P(-0.32, -0.12, 0.31)
    ];
    visorPts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(248, 248, 248, 1)';
    offCtx.fill();

    // 6. SHADOW FIGHT 2 SHOGUN CREST: Wide Sweeping Crescent Horns + Central Spearhead Fin + Sun Emblem!
    // Tall Central Spearhead Crest Fin (rising between the two crescent horns)
    const finPts = [
      P(0, -0.82, 0.44),
      P(0.055, -0.56, 0.41),
      P(0.032, -0.25, 0.39),
      P(-0.032, -0.25, 0.39),
      P(-0.055, -0.56, 0.41)
    ];
    offCtx.beginPath();
    finPts.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(245, 245, 245, 1)';
    offCtx.fill();

    // Bold Circular Warlord Sun Emblem (Maedate)
    const emblemCenter = P(0, -0.24, 0.42);
    offCtx.beginPath();
    offCtx.arc(emblemCenter.x, emblemCenter.y, 11 * emblemCenter.k, 0, Math.PI * 2);
    offCtx.fillStyle = 'rgba(255, 255, 255, 1)';
    offCtx.fill();

    // Wide Sweeping Bull-Crescent Kuwagata Horns (Sweeping WIDE outward, then curving sharply up & in!)
    for (const side of [-1, 1]) {
      const kuwagata = [
        [0.05 * side, -0.24, 0.40, 0.048],
        [0.20 * side, -0.30, 0.41, 0.064],
        [0.39 * side, -0.40, 0.42, 0.072],
        [0.54 * side, -0.55, 0.44, 0.064],
        [0.60 * side, -0.72, 0.45, 0.048],
        [0.54 * side, -0.86, 0.46, 0.028],
        [0.40 * side, -0.94, 0.47, 0.011] // razor-sharp inward-curving crescent tip
      ];

      offCtx.beginPath();
      kuwagata.forEach((seg, i) => {
        const p = P(seg[0] - seg[3] * 0.42 * side, seg[1] - seg[3] * 0.35, seg[2]);
        i === 0 ? offCtx.moveTo(p.x, p.y) : offCtx.lineTo(p.x, p.y);
      });
      for (let i = kuwagata.length - 1; i >= 0; i--) {
        const seg = kuwagata[i];
        const p = P(seg[0] + seg[3] * 0.65 * side, seg[1] + seg[3] * 0.45, seg[2]);
        offCtx.lineTo(p.x, p.y);
      }
      offCtx.closePath();

      const baseP = P(0.05 * side, -0.24, 0.40);
      const tipP = P(0.40 * side, -0.94, 0.47);
      const kGrad = offCtx.createLinearGradient(baseP.x, baseP.y, tipP.x, tipP.y);
      kGrad.addColorStop(0, 'rgba(195, 195, 195, 1)');
      kGrad.addColorStop(0.55, 'rgba(238, 238, 238, 1)');
      kGrad.addColorStop(1, 'rgba(255, 255, 255, 1)');
      offCtx.fillStyle = kGrad;
      offCtx.fill();

      // Raised center ridge spine along each crescent horn
      offCtx.beginPath();
      kuwagata.forEach((seg, i) => {
        const p = P(seg[0], seg[1], seg[2]);
        i === 0 ? offCtx.moveTo(p.x, p.y) : offCtx.lineTo(p.x, p.y);
      });
      offCtx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      offCtx.lineWidth = 2.4;
      offCtx.stroke();
    }

    // 7. SHOGUN MENPO (Commanding Angular Warlord Faceplate)
    // Recessed V-angled eye shadow trough right under the Mabisashi visor
    offCtx.fillStyle = 'rgba(34, 34, 34, 0.96)';
    offCtx.beginPath();
    const eyeShadow = [
      P(-0.28, -0.10, 0.28), P(0, -0.04, 0.30), P(0.28, -0.10, 0.28),
      P(0.25, 0.05, 0.26), P(0, 0.03, 0.28), P(-0.25, 0.05, 0.26)
    ];
    eyeShadow.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fill();

    // Sculpted Angular Shogun Cheekbones & Warlord Mustache-Ridge Armor Plates
    for (const side of [-1, 1]) {
      const cheek = [
        P(0.07 * side, 0.03, 0.27),
        P(0.29 * side, 0.05, 0.27),
        P(0.25 * side, 0.25, 0.26),
        P(0.11 * side, 0.20, 0.27)
      ];
      offCtx.beginPath();
      cheek.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(215, 215, 215, 0.98)';
      offCtx.fill();
    }

    // Sharp Armored Shogun Nose Plate
    const nBridge = P(0, -0.05, 0.33);
    const nTip = P(0, 0.13, 0.38);
    const nL = P(-0.07, 0.14, 0.31);
    const nR = P(0.07, 0.14, 0.31);
    offCtx.beginPath();
    offCtx.moveTo(nBridge.x, nBridge.y);
    offCtx.lineTo(nR.x, nR.y);
    offCtx.lineTo(nTip.x, nTip.y);
    offCtx.lineTo(nL.x, nL.y);
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(250, 250, 250, 1)';
    offCtx.fill();

    // Rigid Armored Menpo Lower Jaw & Stoic Scowl Frame (coplanar z=0.25–0.27 so it holds rock-solid during yaw)
    const jawFrame = [
      P(-0.25, 0.16, 0.25), P(0, 0.14, 0.27), P(0.25, 0.16, 0.25),
      P(0.23, 0.38, 0.25), P(0.10, 0.45, 0.26), P(0, 0.47, 0.27),
      P(-0.10, 0.45, 0.26), P(-0.23, 0.38, 0.25)
    ];
    offCtx.beginPath();
    jawFrame.forEach((pt, i) => i === 0 ? offCtx.moveTo(pt.x, pt.y) : offCtx.lineTo(pt.x, pt.y));
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(195, 195, 195, 0.98)';
    offCtx.fill();

    // Fierce Downturned Menpo Scowl / Mouth Grille Cavity (Shogun warlord expression)
    const mTopL = P(-0.17, 0.23, 0.26);
    const mTopM = P(0, 0.19, 0.27);
    const mTopR = P(0.17, 0.23, 0.26);
    const mBotL = P(-0.16, 0.34, 0.26);
    const mBotM = P(0, 0.33, 0.27);
    const mBotR = P(0.16, 0.34, 0.26);

    offCtx.filter = 'blur(1.1px)';
    offCtx.beginPath();
    offCtx.moveTo(mTopL.x, mTopL.y);
    offCtx.quadraticCurveTo(mTopM.x, mTopM.y, mTopR.x, mTopR.y);
    offCtx.lineTo(mBotR.x, mBotR.y);
    offCtx.quadraticCurveTo(mBotM.x, mBotM.y, mBotL.x, mBotL.y);
    offCtx.closePath();
    offCtx.fillStyle = 'rgba(26, 26, 26, 0.96)';
    offCtx.fill();

    // Armored Menpo Vertical Grille Teeth & Corner Warlord Tusks (coplanar z=0.27)
    offCtx.filter = 'blur(0.7px)';
    for (const side of [-1, 1]) {
      // Corner upward Oni-Shogun tusk
      const tBase = P(0.135 * side, 0.34, 0.27);
      const tTip = P(0.13 * side, 0.23, 0.275);
      offCtx.beginPath();
      offCtx.moveTo(tBase.x - 4.6 * side, tBase.y);
      offCtx.lineTo(tBase.x + 4.6 * side, tBase.y);
      offCtx.lineTo(tTip.x, tTip.y);
      offCtx.closePath();
      offCtx.fillStyle = 'rgba(242, 242, 242, 1)';
      offCtx.fill();

      // Menpo faceplate teeth bars
      const gTop = P(0.055 * side, 0.21, 0.27);
      const gBot = P(0.055 * side, 0.33, 0.27);
      offCtx.beginPath();
      offCtx.moveTo(gTop.x, gTop.y);
      offCtx.lineTo(gBot.x, gBot.y);
      offCtx.strokeStyle = 'rgba(225, 225, 225, 0.95)';
      offCtx.lineWidth = 3.2;
      offCtx.stroke();
    }

    // Center Menpo Grille Bar & Armored Square Chin (Otakebi)
    const cTop = P(0, 0.20, 0.27);
    const cBot = P(0, 0.33, 0.27);
    offCtx.beginPath();
    offCtx.moveTo(cTop.x, cTop.y);
    offCtx.lineTo(cBot.x, cBot.y);
    offCtx.strokeStyle = 'rgba(225, 225, 225, 0.95)';
    offCtx.lineWidth = 3.0;
    offCtx.stroke();

    // Tiered Throat Guard (Nodowa / Yodarekake)
    offCtx.filter = 'blur(2.4px)';
    [0.51, 0.58, 0.65].forEach((ty, idx) => {
      const w = 0.24 - idx * 0.03;
      const y1 = P(-w, ty, 0.19);
      const y2 = P(w, ty, 0.19);
      offCtx.beginPath();
      offCtx.moveTo(y1.x, y1.y);
      offCtx.lineTo(y2.x, y2.y);
      offCtx.strokeStyle = 'rgba(185, 185, 185, 0.90)';
      offCtx.lineWidth = 4.6;
      offCtx.stroke();
    });
    offCtx.filter = 'none';

    // 8. PIERCING NARROW GLOWING CRIMSON SHOGUN EYES & SUBTLE SCOWL GLOW
    const eyeCoords = [];
    for (const side of [-1, 1]) {
      // Narrow, furious V-slanted Shadow Fight 2 Shogun eyes peering right under the V-visor!
      const e1 = P(0.055 * side, -0.025, 0.28);
      const e2 = P(0.22 * side, -0.065, 0.27);
      const e3 = P(0.18 * side, -0.015, 0.26);
      const e4 = P(0.055 * side, 0.012, 0.28);

      redCtx.beginPath();
      redCtx.moveTo(e1.x, e1.y);
      redCtx.lineTo(e2.x, e2.y);
      redCtx.lineTo(e3.x, e3.y);
      redCtx.lineTo(e4.x, e4.y);
      redCtx.closePath();
      redCtx.fillStyle = 'rgba(255, 35, 15, 1)';
      redCtx.fill();

      const midX = (e1.x + e2.x + e3.x + e4.x) / 4;
      const midY = (e1.y + e2.y + e3.y + e4.y) / 4;
      const pupilDx = clamp(lx * 3.2, -3.2, 3.2);
      const pupilDy = clamp(ly * 2.0, -2.0, 2.0);

      redCtx.beginPath();
      redCtx.arc(midX + pupilDx, midY + pupilDy, 3.2, 0, Math.PI * 2);
      redCtx.fillStyle = 'rgba(255, 245, 210, 1)';
      redCtx.fill();

      eyeCoords.push([midX / mw * W, midY / mh * H]);
    }

    // Subtle crimson warlord ember inside the Menpo mouth grille
    redCtx.beginPath();
    redCtx.moveTo(mTopL.x, mTopL.y);
    redCtx.quadraticCurveTo(mTopM.x, mTopM.y, mTopR.x, mTopR.y);
    redCtx.quadraticCurveTo(mBotM.x, mBotM.y, mBotL.x, mBotL.y);
    redCtx.closePath();
    redCtx.strokeStyle = 'rgba(255, 40, 20, 0.78)';
    redCtx.lineWidth = 2.4;
    redCtx.stroke();

    this.eyeScreenCoords = eyeCoords;
    return eyeCoords;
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

    // Organic breathing
    const breath = Math.sin(t * 0.0024) * 0.018;

    const portrait = H > W * 1.1 || W < 760;
    const cx = portrait ? mw * 0.5 : mw * 0.68;
    const cy = portrait ? mh * 0.30 : mh * 0.53;
    const scaleVal = (portrait ? mh * 0.42 : mh * 0.70) * (1 + breath);

    // Natural lifelike sway when mouse idle; direct tracking when pointer active
    if (this.pointer) {
      this.targetYaw = clamp(((this.pointer.x - W * 0.5) / (W * 0.5)) * 0.25, -0.25, 0.25);
      this.targetPitch = clamp(((this.pointer.y - H * 0.5) / (H * 0.5)) * 0.20, -0.20, 0.20);
    } else {
      this.targetYaw = Math.sin(t * 0.0012) * 0.14;
      this.targetPitch = Math.cos(t * 0.0016) * 0.07;
    }

    // Smooth head tilt interpolation
    this.yaw += (this.targetYaw - this.yaw) * 0.10;
    this.pitch += (this.targetPitch - this.pitch) * 0.10;

    // Laser & light target point: follows mouse cursor directly
    const targetX = this.pointer ? this.pointer.x : (cx / mw * W + Math.cos(t * 0.0018) * 200);
    const targetY = this.pointer ? this.pointer.y : (cy / mh * H + Math.sin(t * 0.0024) * 140);

    // Render 3D Samurai Kabuto Oni Mask heightfield to offscreen buffer
    this.renderSamuraiKabutoOniMask(this.yaw, this.pitch + breath, cx, cy, scaleVal, targetX, targetY);

    const fd = this.offCtx.getImageData(0, 0, mw, mh).data;
    const rd = this.redCtx.getImageData(0, 0, mw, mh).data;

    ctx.font = this.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maskCenterX = (cx / mw) * W;
    const maskCenterY = (cy / mh) * H;
    const sampleH = (sx, sy) => fd[(clamp(sy, 0, mh - 1) * mw + clamp(sx, 0, mw - 1)) * 4] / 255;

    // Directional cast-shadow offset opposite the mouse light source
    const shadowOffX = Math.round(clamp((targetX - maskCenterX) / (W * 0.5), -1, 1) * 7);
    const shadowOffY = Math.round(clamp((targetY - maskCenterY) / (H * 0.5), -1, 1) * 6 - 3);
    let lastFontIdx = -1;

    // Render Seamless 3D Protruding Bas-Relief Matrix with Perspective Scaling, Depth Parallax & Cast Shadow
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

        const hC = fd[idx] / 255;
        const redB = rd[idx] / 255;

        const x = c * cw + cw / 2;
        const y = r * ch + ch / 2;
        const mDist = Math.hypot(x - targetX, y - targetY);

        const i = r * cols + c;
        let glyph = GLYPHS[this.chars[i]];

        // Compute 3D surface normal from heightfield gradient
        let nx = 0, ny = 0, nz = 1;
        if (hC > 0.01 && faceE > 0.01) {
          const hL = sampleH(px - 2, py);
          const hR = sampleH(px + 2, py);
          const hU = sampleH(px, py - 2);
          const hD = sampleH(px, py + 2);
          nx = (hL - hR) * 5.2;
          ny = (hU - hD) * 5.2;
          const nLen = Math.sqrt(nx * nx + ny * ny + 1);
          nx /= nLen;
          ny /= nLen;
          nz = 1 / nLen;
        }

        // True 3D Perspective Camera Bulge + controlled parallax (pops out without shearing the mouth/fangs!)
        const lift = hC * faceE;
        const persp = 1 / (1 - lift * 0.20);
        const wx = maskCenterX + (x - maskCenterX) * persp + nx * lift * 7 + this.yaw * lift * 14;
        const wy = maskCenterY + (y - maskCenterY) * persp + ny * lift * 5 + this.pitch * lift * 12 - lift * 5;

        // Perspective font scaling: glyphs physically grow larger & bolder as they bulge toward the viewer
        const fontIdx = this.fonts
          ? clamp(Math.round(1 + lift * 3.8), 0, this.fonts.length - 1)
          : 0;
        if (this.fonts && fontIdx !== lastFontIdx) {
          ctx.font = this.fonts[fontIdx];
          lastFontIdx = fontIdx;
        }

        if (redB > 0.22 && faceE > 0.1) {
          // Piercing glowing crimson demonic eyes & snarl
          const redVal = level(clamp(redB * faceE * (0.82 + 0.14 * Math.sin(t * 0.005)), 0.38, 0.94));
          ctx.fillStyle = this.redPalette[redVal];
          ctx.fillText(glyph, wx, wy);
        } else {
          // Continuous seamless glowing phosphor wall base (ZERO dead black spots)
          let wallB = (0.33 + 0.07 * Math.sin(r * 0.18 + t * 0.001)) * this.jitter[i];

          // Soft 3D cast drop shadow on the wall behind the protruding Samurai mask
          if (faceE > 0.1 && hC < 0.22) {
            const occH = sampleH(px + shadowOffX, py + shadowOffY);
            if (occH > 0.28) {
              const shadowStrength = clamp((occH - 0.28) / 0.55, 0, 1) * faceE;
              wallB *= (1 - shadowStrength * 0.58);
            }
          }

          let b = wallB;

          if (faceE > 0 && hC > 0.01) {
            // 3D directional light vector following mouse + overhead key light
            const ldx = clamp((targetX - x) / 330, -0.86, 0.86);
            const ldy = clamp((targetY - y) / 330 - 0.28, -0.86, 0.86);
            const ldz = 0.74;
            const lLen = Math.sqrt(ldx * ldx + ldy * ldy + ldz * ldz);
            const lx = ldx / lLen, ly = ldy / lLen, lz = ldz / lLen;

            // Diffuse shading
            const diff = clamp(nx * lx + ny * ly + nz * lz, 0, 1);

            // Balanced Blinn-Phong specular highlight (luminous phosphor green with crisp highlights)
            const hx = lx, hy = ly, hz = lz + 1;
            const hLen = Math.sqrt(hx * hx + hy * hy + hz * hz);
            const ndoth = clamp((nx * hx + ny * hy + nz * hz) / hLen, 0, 1);
            const spec = Math.pow(ndoth, 10.5);

            // Subtle Fresnel rim highlight so protruding contours catch light cleanly
            const rim = Math.pow(1 - nz, 1.9) * 0.34;

            // Sweet-spot 3D protrusion luminance: vibrant phosphor green, never washed out or too dark
            const reliefB = clamp(0.11 + diff * 0.50 + spec * 0.46 + rim + hC * 0.21, 0.10, 0.95);
            const blend = clamp(hC * 3.8, 0, 1) * faceE;
            b = wallB * (1 - blend) + reliefB * (0.87 + 0.13 * this.jitter[i]) * blend;
          }

          // Dynamic mouse point light reflection across both wall & helmet
          if (mDist < 250 && faceE > 0.15) {
            const lightGleam = (1 - mDist / 250) * 0.30;
            b = Math.min(0.97, b + lightGleam);
            if (Math.random() < lightGleam * 0.21) {
              this.chars[i] = randGlyph();
              glyph = GLYPHS[this.chars[i]];
            }
          }

          ctx.fillStyle = this.inkPalette[level(clamp(b, 0.08, 0.98))];
          ctx.fillText(glyph, wx, wy);
        }
      }
    }
    ctx.font = this.font;

    // Balanced CRT Phosphor Bloom Pass
    if (this.bloomCanvas && this.bloomCtx && !this.reduced) {
      const bw = this.bloomCanvas.width;
      const bh = this.bloomCanvas.height;
      this.bloomCtx.clearRect(0, 0, bw, bh);
      this.bloomCtx.filter = 'blur(5px)';
      this.bloomCtx.drawImage(this.canvas, 0, 0, bw, bh);
      this.bloomCtx.filter = 'none';

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.34;
      ctx.drawImage(this.bloomCanvas, 0, 0, W, H);
      ctx.restore();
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

    // Mouse flashlight phosphor aura
    if (this.pointer && !this.reduced) {
      const r = 160;
      const grad = ctx.createRadialGradient(targetX, targetY, 0, targetX, targetY, r);
      grad.addColorStop(0, 'rgba(57, 211, 83, 0.22)');
      grad.addColorStop(0.5, 'rgba(57, 211, 83, 0.08)');
      grad.addColorStop(1, 'rgba(57, 211, 83, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = grad;
      ctx.fillRect(targetX - r, targetY - r, r * 2, r * 2);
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
