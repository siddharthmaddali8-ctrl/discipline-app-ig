/**
 * मुट्ठी POLICE — "Through the Breach" 6-Portal Command Hub
 *
 * Inspired by shvgvn.com's "Through the breach" section, adapted to Mutthi Police's
 * phosphor green (#39d353) aesthetic in pure Canvas 2D:
 *  - 6 staggered pixel-masked breach portals with living ASCII event horizons
 *  - Quantized 10px jagged digital tear edges that breathe idle & expand on hover
 *  - Live offscreen module previews driven by real storage.js telemetry
 *  - Full-viewport 3D parallax floating code debris reacting to scroll & cursor
 *  - Autonomous ASCII critters scuttling across the dark void
 *  - "Fall right in" click expansion transition into each module view
 */

import { storage } from './storage.js';

const HUB_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/\\|=+-*#$%&@!?;:~^';
const DEBRIS_GLYPHS = ['@', '$', 'D', '3', '[', ']', '~', '^', 'X', '<', '\\', '+', '/', '#', '%', '0', '1', '=', '&', ';'];
const CRITTER_FRAMES = [
  ['<≡o≡>', '/[x]\\', '<=o=>'],
  ['-{o}-', '\\[x]/', ':=o=:'],
];

const hubClamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hubRandInt = (n) => Math.floor(Math.random() * n);
const hubRandGlyph = () => HUB_GLYPHS[hubRandInt(HUB_GLYPHS.length)];

const PORTAL_DEFS = [
  {
    id: 'dashboard',
    index: '01',
    title: 'Discipline & Tasks',
    desc: 'Core streak ledger, daily habit checklist, urge defense & live 365-day contribution matrix.',
    linkLabel: 'OPEN DASHBOARD',
    target: 'dashboard',
    slot: 'slot-1',
  },
  {
    id: 'workout',
    index: '02',
    title: 'Gym Splits',
    desc: '3-day Push, Pull & Shoulders workout logger with week-over-week progressive overload.',
    linkLabel: 'OPEN GYM SPLITS',
    target: 'workout',
    slot: 'slot-2',
  },
  {
    id: 'nutrition',
    index: '03',
    title: 'Calorie Tracking',
    desc: 'Precision 1,250–1,400 kcal mess hall food log, protein ledger & one-tap meal presets.',
    linkLabel: 'OPEN MESS HALL',
    target: 'nutrition',
    slot: 'slot-3',
  },
  {
    id: 'notewall',
    index: '04',
    title: 'Daily Notewall',
    desc: '1–10 daily discipline scoring, war-room execution logs & tactical reflection wall.',
    linkLabel: 'OPEN NOTEWALL',
    target: 'notewall',
    slot: 'slot-4',
  },
  {
    id: 'analytics',
    index: '05',
    title: 'Discipline Analytics',
    desc: '8-week & 6-month adherence curves, streak velocity & behavioral telemetry.',
    linkLabel: 'OPEN ANALYTICS',
    target: 'analytics',
    slot: 'slot-5',
  },
  {
    id: 'ranks',
    index: '06',
    title: 'Ranks & Medals',
    desc: 'Progression codex from Cadet to Titan, XP milestones & earned commendation medals.',
    linkLabel: 'OPEN CODEX',
    target: 'ranks',
    slot: 'slot-6',
  },
];

// Deterministic hash for quantized pixel-block noise
function blockHash(x, y, seed) {
  let n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

export class HubController {
  constructor(app) {
    this.app = app;
    this.section = document.getElementById('view-hub');
    this.voidCanvas = document.getElementById('hub-void-canvas');
    this.gridEl = document.getElementById('hub-portals-grid');
    this.scrollTopBtn = document.getElementById('btn-hub-scroll-top');

    if (!this.section || !this.voidCanvas || !this.gridEl) return;

    this.voidCtx = this.voidCanvas.getContext('2d');
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.running = false;
    this.raf = 0;
    this.frame = 0;
    this.t0 = 0;

    this.mouse = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, active: false };
    this.scrollY = 0;

    this.debris = [];
    this.critters = [];
    this.portals = [];

    this.loop = this.loop.bind(this);
    this.onScroll = this.onScroll.bind(this);
    this.onResize = this.onResize.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);

    this.buildDOM();
    this.initVoidParticles();
    this.bindEvents();
  }

  buildDOM() {
    this.gridEl.innerHTML = '';
    this.portals = PORTAL_DEFS.map((def, idx) => {
      const card = document.createElement('article');
      card.className = `breach-portal-card breach-${def.slot}`;
      card.dataset.portalTarget = def.target;

      const stage = document.createElement('button');
      stage.type = 'button';
      stage.className = 'breach-portal-stage';
      stage.setAttribute('aria-label', `Enter ${def.title}`);

      const canvas = document.createElement('canvas');
      canvas.className = 'breach-portal-canvas';
      stage.appendChild(canvas);

      const meta = document.createElement('div');
      meta.className = 'breach-portal-meta';
      meta.innerHTML = `
        <span class="breach-portal-index">${def.index}</span>
        <h2 class="breach-portal-title">${def.title}</h2>
        <p class="breach-portal-desc">${def.desc}</p>
        <button type="button" class="breach-portal-link" data-portal-trigger="${def.target}">
          <span>${def.linkLabel}</span>
          <span class="breach-arrow" aria-hidden="true">&#8599;</span>
        </button>
      `;

      card.appendChild(stage);
      card.appendChild(meta);
      this.gridEl.appendChild(card);

      // Offscreen preview buffer (220x220) for live module thumbnail
      const previewCanvas = document.createElement('canvas');
      previewCanvas.width = 220;
      previewCanvas.height = 220;
      const previewCtx = previewCanvas.getContext('2d');

      // Generate radial ASCII ring glyph slots for this portal
      const ringGlyphs = [];
      const count = 310;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 * 7 + (Math.random() - 0.5) * 0.25;
        // Bias more glyphs near the inner breach rim
        const u = Math.random();
        const radius = 0.36 + Math.pow(u, 1.15) * 0.58;
        ringGlyphs.push({
          angle,
          radius,
          char: hubRandGlyph(),
          size: 9 + Math.floor(Math.random() * 5),
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.9,
          jitterR: (Math.random() - 0.5) * 0.03,
        });
      }

      const portalState = {
        def,
        seed: (idx + 1) * 17.3,
        card,
        stage,
        canvas,
        ctx: canvas.getContext('2d'),
        previewCanvas,
        previewCtx,
        ringGlyphs,
        hover: 0,
        targetHover: 0,
        falling: false,
        fallStart: 0,
        size: 340,
      };

      const triggerEnter = (e) => {
        e.preventDefault();
        this.enterPortal(portalState);
      };

      stage.addEventListener('pointerenter', () => { portalState.targetHover = 1; });
      stage.addEventListener('pointerleave', () => { portalState.targetHover = 0; });
      stage.addEventListener('focus', () => { portalState.targetHover = 1; });
      stage.addEventListener('blur', () => { portalState.targetHover = 0; });
      stage.addEventListener('click', triggerEnter);

      const linkBtn = meta.querySelector('.breach-portal-link');
      linkBtn?.addEventListener('pointerenter', () => { portalState.targetHover = 1; });
      linkBtn?.addEventListener('pointerleave', () => { portalState.targetHover = 0; });
      linkBtn?.addEventListener('click', triggerEnter);

      return portalState;
    });
  }

  initVoidParticles() {
    this.debris = [];
    for (let i = 0; i < 56; i++) {
      const z = 0.15 + Math.random() * 0.85;
      this.debris.push({
        x: Math.random(),
        y: Math.random() * 1.6,
        z,
        char: DEBRIS_GLYPHS[hubRandInt(DEBRIS_GLYPHS.length)],
        rot: (Math.random() - 0.5) * 0.8,
        rotSpeed: (Math.random() - 0.5) * 0.004,
        driftX: (Math.random() - 0.5) * 0.00008,
        driftY: -0.00004 - Math.random() * 0.00012 * z,
      });
    }

    this.critters = [];
    for (let i = 0; i < 3; i++) {
      this.critters.push({
        x: Math.random() * window.innerWidth,
        y: 180 + Math.random() * 600,
        ang: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.35,
        kind: i % 3,
        phase: Math.random() * 10,
      });
    }
  }

  bindEvents() {
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });

    this.scrollTopBtn?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.app.playAudio('click');
    });

    // Re-render live preview thumbnails whenever storage changes
    storage.subscribe(() => {
      if (this.running) this.renderAllPreviews();
    });
  }

  onPointerMove(e) {
    if (!this.running) return;
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
    this.mouse.active = true;
  }

  onScroll() {
    if (!this.running) return;
    this.scrollY = window.scrollY || window.pageYOffset || 0;
  }

  onResize() {
    if (!this.running) return;
    this.layout();
  }

  // Router hook: called by app.navigateTo('hub')
  render() {
    this.start();
  }

  start() {
    if (!this.voidCtx) return;
    document.body.classList.add('hub-mode');
    this.running = true;
    this.frame = 0;
    this.t0 = performance.now();
    this.scrollY = window.scrollY || 0;

    // Reset any falling state
    this.portals.forEach((p) => {
      p.falling = false;
      p.targetHover = 0;
      p.card.classList.remove('is-falling');
    });

    this.layout();
    this.renderAllPreviews();

    cancelAnimationFrame(this.raf);
    // Paint frame 0 synchronously so portals & void appear instantly
    this.drawFrame(0);
    if (!this.reduced) {
      this.raf = requestAnimationFrame(this.loop);
    }
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    document.body.classList.remove('hub-mode');
  }

  layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    this.W = W;
    this.H = H;
    this.dpr = dpr;

    this.voidCanvas.width = Math.round(W * dpr);
    this.voidCanvas.height = Math.round(H * dpr);
    this.voidCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const portalSize = W < 540 ? Math.min(W - 40, 310) : 340;
    this.portals.forEach((p) => {
      p.size = portalSize;
      p.canvas.width = Math.round(portalSize * dpr);
      p.canvas.height = Math.round(portalSize * dpr);
      p.canvas.style.width = `${portalSize}px`;
      p.canvas.style.height = `${portalSize}px`;
      p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  enterPortal(portal) {
    if (portal.falling) return;
    this.app.playAudio('check');
    this.app.vibrate(35);

    if (this.reduced) {
      this.stop();
      this.app.navigateTo(portal.def.target);
      return;
    }

    portal.falling = true;
    portal.fallStart = performance.now();
    portal.card.classList.add('is-falling');

    setTimeout(() => {
      this.stop();
      this.app.navigateTo(portal.def.target);
    }, 340);
  }

  // --------------------------------------------------- LIVE PREVIEW CARDS --
  renderAllPreviews() {
    const safe = (fn, fallback) => {
      try { return fn() ?? fallback; } catch (e) { return fallback; }
    };

    const streakData = safe(() => storage.getStreakData(), {});
    const todayComp = safe(() => storage.getCompletionRate(), {});
    const nutrition = safe(() => storage.getDailyNutritionTotals(), {});
    const targets = safe(() => storage.getNutritionTargets(), {});
    const workouts = safe(() => storage.getAllWorkouts(), []);
    const journals = safe(() => storage.getAllJournalEntries(), {});
    const weekly = safe(() => storage.getWeeklyAnalytics(7), []);
    const rank = safe(() => storage.getCurrentRank(), {});
    const xpData = safe(() => storage.getXPData(), {});
    const badges = safe(() => storage.getUnlockedBadges(), []);

    const telemetry = {
      streak: streakData.currentStreak || 0,
      bestStreak: streakData.bestStreak || 0,
      compPct: todayComp.percentage || 0,
      compDone: todayComp.completed || 0,
      compTotal: todayComp.total || 6,
      calories: Math.round(nutrition.calories || 0),
      protein: Math.round(nutrition.protein || 0),
      calMin: targets.minCalories || 1250,
      calMax: targets.maxCalories || 1400,
      workoutCount: Array.isArray(workouts) ? workouts.length : Object.keys(workouts || {}).length,
      journals: journals || {},
      weekly: Array.isArray(weekly) ? weekly : [],
      rankLabel: (rank && rank.label) ? rank.label : 'Cadet',
      xp: (xpData && xpData.totalXP) ? xpData.totalXP : 0,
      badgeCount: Array.isArray(badges) ? badges.length : 0,
    };

    this.portals.forEach((p) => this.drawModulePreview(p, telemetry));
  }

  drawModulePreview(portal, data) {
    const ctx = portal.previewCtx;
    const S = 220;

    // Dark tactical card backdrop
    ctx.fillStyle = '#0b1015';
    ctx.fillRect(0, 0, S, S);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(57, 211, 83, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 20; x < S; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
    }
    for (let y = 20; y < S; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke();
    }

    const id = portal.def.id;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (id === 'dashboard') {
      // Streak + mini contribution heatmap
      ctx.fillStyle = 'rgba(57, 211, 83, 0.14)';
      ctx.fillRect(42, 42, 136, 54);
      ctx.strokeStyle = 'rgba(57, 211, 83, 0.45)';
      ctx.strokeRect(42, 42, 136, 54);

      ctx.fillStyle = '#39d353';
      ctx.font = '800 30px "JetBrains Mono", monospace';
      ctx.fillText(String(data.streak).padStart(2, '0'), 82, 70);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e6edf3';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText('DAYS CLEAN', 112, 62);
      ctx.fillStyle = '#8b949e';
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillText(`${data.compDone}/${data.compTotal} HABITS`, 112, 78);

      // Mini 7x4 contribution grid
      const gx = 46, gy = 112, cell = 15, gap = 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 7; c++) {
          const lvl = ((r * 7 + c + data.streak) % 4);
          ctx.fillStyle = lvl === 0 ? '#161b22' : lvl === 1 ? '#0e4429' : lvl === 2 ? '#26a641' : '#39d353';
          ctx.fillRect(gx + c * (cell + gap), gy + r * (cell + gap), cell, cell);
        }
      }
    } else if (id === 'workout') {
      // 3-Day Gym Split progression card
      ctx.fillStyle = '#e6edf3';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText('3-DAY IRON SPLIT', S / 2, 54);

      const splits = [
        { label: 'D1 PUSH', pct: 0.85, col: '#39d353' },
        { label: 'D2 PULL', pct: 0.72, col: '#2ea043' },
        { label: 'D3 DELTS', pct: 0.64, col: '#56d364' },
      ];
      splits.forEach((sp, i) => {
        const y = 80 + i * 28;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#8b949e';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText(sp.label, 42, y + 6);
        ctx.fillStyle = '#161b22';
        ctx.fillRect(96, y, 82, 12);
        ctx.fillStyle = sp.col;
        ctx.fillRect(96, y, 82 * sp.pct, 12);
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#39d353';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(`${data.workoutCount} SESSIONS LOGGED`, S / 2, 174);
    } else if (id === 'nutrition') {
      // Circular calorie gauge (1250 - 1400 kcal)
      const cx = S / 2, cy = 104, r = 46;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#161b22';
      ctx.lineWidth = 10;
      ctx.stroke();

      const ratio = hubClamp(data.calories / data.calMax, 0.08, 1);
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = data.calories > data.calMax ? '#ff2a1c' : '#39d353';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(String(data.calories), cx, cy - 4);
      ctx.fillStyle = '#8b949e';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText('KCAL TODAY', cx, cy + 16);

      ctx.fillStyle = 'rgba(57, 211, 83, 0.16)';
      ctx.fillRect(52, 162, 116, 20);
      ctx.fillStyle = '#39d353';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(`TARGET ${data.calMin}-${data.calMax}`, cx, 172);
    } else if (id === 'notewall') {
      // Daily Notewall 1-10 Score card
      const keys = Object.keys(data.journals).sort();
      const latest = keys.length ? data.journals[keys[keys.length - 1]] : null;
      const score = latest && latest.score ? latest.score : 8;

      ctx.fillStyle = 'rgba(57, 211, 83, 0.14)';
      ctx.fillRect(68, 44, 84, 52);
      ctx.strokeStyle = '#39d353';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(68, 44, 84, 52);

      ctx.fillStyle = '#39d353';
      ctx.font = '800 26px "JetBrains Mono", monospace';
      ctx.fillText(`${score}/10`, S / 2, 70);

      // Encrypted log lines
      ctx.textAlign = 'left';
      const lines = ['> LOCKED IN PROTOCOL', '> ZERO URGE LEAKS', '> EXECUTION VERIFIED'];
      lines.forEach((ln, i) => {
        ctx.fillStyle = i === 0 ? '#e6edf3' : '#8b949e';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(ln, 44, 118 + i * 18);
      });
    } else if (id === 'analytics') {
      // Phosphor green telemetry bar chart
      ctx.fillStyle = '#e6edf3';
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.fillText('WEEKLY ADHERENCE', S / 2, 54);

      const vals = data.weekly.length
        ? data.weekly.slice(-7).map((w) => hubClamp((w.avgCompletion || w.rate || 65) / 100, 0.15, 1))
        : [0.45, 0.62, 0.58, 0.78, 0.85, 0.92, 0.88];

      const bx = 44, baseY = 154, bw = 14, gap = 6, maxH = 74;
      vals.forEach((v, i) => {
        const h = Math.round(v * maxH);
        ctx.fillStyle = i === vals.length - 1 ? '#d6ffdc' : '#39d353';
        ctx.fillRect(bx + i * (bw + gap), baseY - h, bw, h);
      });

      ctx.fillStyle = '#39d353';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(`${data.compPct}% TODAY`, S / 2, 174);
    } else if (id === 'ranks') {
      // Command Shield + Rank title + XP bar
      const cx = S / 2, cy = 88;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 34);
      ctx.lineTo(cx + 30, cy - 22);
      ctx.lineTo(cx + 26, cy + 12);
      ctx.lineTo(cx, cy + 32);
      ctx.lineTo(cx - 26, cy + 12);
      ctx.lineTo(cx - 30, cy - 22);
      ctx.closePath();
      ctx.fillStyle = 'rgba(57, 211, 83, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#39d353';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText(data.rankLabel.toUpperCase(), cx, cy);

      ctx.fillStyle = '#161b22';
      ctx.fillRect(48, 140, 124, 10);
      ctx.fillStyle = '#39d353';
      ctx.fillRect(48, 140, 124 * hubClamp((data.xp % 500) / 500 || 0.35, 0.15, 1), 10);

      ctx.fillStyle = '#8b949e';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(`${data.xp} XP // ${data.badgeCount} MEDALS`, cx, 166);
    }
  }

  // ------------------------------------------------------------- MAIN LOOP --
  loop(now) {
    if (!this.running) return;
    this.frame++;
    this.drawFrame(now - this.t0);
    this.raf = requestAnimationFrame(this.loop);
  }

  drawFrame(t) {
    this.drawVoid(t);
    for (let i = 0; i < this.portals.length; i++) {
      this.drawPortal(this.portals[i], t);
    }
  }

  // --------------------------------------------------- 3D PARALLAX VOID --
  drawVoid(t) {
    const { voidCtx: ctx, W, H, mouse, scrollY } = this;
    ctx.clearRect(0, 0, W, H);

    const mx = mouse.active ? (mouse.x - W * 0.5) : 0;
    const my = mouse.active ? (mouse.y - H * 0.5) : 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. 3D Parallax Floating Code Debris
    for (let i = 0; i < this.debris.length; i++) {
      const p = this.debris[i];
      p.x += p.driftX;
      p.y += p.driftY;
      p.rot += p.rotSpeed;

      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;
      if (p.y < -0.1) p.y = 1.5;

      const parallaxScroll = scrollY * (0.12 + p.z * 0.55);
      const px = p.x * W - mx * p.z * 0.045;
      const py = ((p.y * H - parallaxScroll) % (H + 160) + (H + 160)) % (H + 160) - 80 - my * p.z * 0.035;

      const fontSize = Math.round(11 + p.z * 26);
      const alpha = (0.07 + p.z * 0.42).toFixed(3);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);
      ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(57, 211, 83, ${alpha})`;
      ctx.fillText(p.char, 0, 0);
      ctx.restore();
    }

    // 2. Autonomous ASCII Critters scuttling across the dark void
    const legFrame = Math.floor(t / 150) % 2;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      let spd = c.speed;

      // Scurry away if cursor gets close
      if (mouse.active) {
        const dx = c.x - mouse.x;
        const dy = c.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          c.ang = Math.atan2(dy, dx);
          spd = 2.1;
        }
      }

      c.ang += Math.sin(t * 0.002 + c.phase) * 0.04 + (Math.random() - 0.5) * 0.06;
      c.x += Math.cos(c.ang) * spd;
      c.y += Math.sin(c.ang) * spd;

      if (c.x < -40) c.x = W + 40;
      if (c.x > W + 40) c.x = -40;
      if (c.y < -40) c.y = H + 40;
      if (c.y > H + 40) c.y = -40;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.fillStyle = 'rgba(130, 255, 155, 0.72)';
      ctx.fillText(CRITTER_FRAMES[legFrame][c.kind], 0, 0);
      ctx.restore();
    }
  }

  // ------------------------------------------------ PIXEL-MASKED PORTAL --
  drawPortal(portal, t) {
    const { ctx, size: S, previewCanvas, ringGlyphs, seed } = portal;
    const cx = S / 2;
    const cy = S / 2;
    const half = S / 2;

    // Smooth hover lerp
    portal.hover += (portal.targetHover - portal.hover) * 0.12;
    let fallBoost = 0;
    if (portal.falling) {
      fallBoost = hubClamp((performance.now() - portal.fallStart) / 340, 0, 1);
    }

    const h = portal.hover;
    const openRadius = 0.43 + h * 0.14 + fallBoost * 0.65;

    ctx.clearRect(0, 0, S, S);

    // Subtle ambient phosphor aura behind breach
    const aura = ctx.createRadialGradient(cx, cy, half * 0.15, cx, cy, half * 0.96);
    aura.addColorStop(0, `rgba(57, 211, 83, ${(0.18 + h * 0.14).toFixed(3)})`);
    aura.addColorStop(0.55, `rgba(57, 211, 83, ${(0.07 + h * 0.06).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, S, S);

    // LAYER 1: Quantized 10px Pixel-Block Mask revealing the live module preview
    const tile = 10;
    const previewSize = 220;
    const offset = (S - previewSize) / 2;
    const pulseTime = Math.floor(t / 180);

    for (let y = offset; y < offset + previewSize; y += tile) {
      for (let x = offset; x < offset + previewSize; x += tile) {
        const dx = (x + tile * 0.5 - cx) / half;
        const dy = (y + tile * 0.5 - cy) / half;
        const dist = Math.hypot(dx, dy);

        const gx = Math.floor(x / tile);
        const gy = Math.floor(y / tile);
        const staticNoise = (blockHash(gx, gy, seed) - 0.5) * 0.22;
        const liveFlicker = (blockHash(gx, gy, seed + pulseTime * 0.13) - 0.5) * 0.06;

        if (dist + staticNoise + liveFlicker < openRadius) {
          const sx = x - offset;
          const sy = y - offset;
          ctx.drawImage(previewCanvas, sx, sy, tile, tile, x, y, tile, tile);

          // Occasional hot pixel edge highlight right along the jagged tear
          if (dist + staticNoise > openRadius - 0.055) {
            ctx.fillStyle = `rgba(57, 211, 83, ${(0.18 + h * 0.22).toFixed(3)})`;
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }
    }

    // LAYER 2: Dense Radial ASCII Event Horizon Halo
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const scrambleRate = h > 0.1 ? 0.08 : 0.015;
    for (let i = 0; i < ringGlyphs.length; i++) {
      const g = ringGlyphs[i];
      if (!this.reduced && Math.random() < scrambleRate) {
        g.char = hubRandGlyph();
      }

      // Expand halo outward on hover / fall
      const dynR = g.radius + h * 0.075 + fallBoost * 0.45 + Math.sin(t * 0.002 + g.phase) * 0.012;
      const distFromRim = dynR - openRadius;

      // Skip glyphs deep inside the open breach core (keep slight edge overlap for torn-code feel)
      if (distFromRim < -0.045) continue;
      if (dynR > 0.99) continue;

      const x = cx + Math.cos(g.angle) * dynR * half;
      const y = cy + Math.sin(g.angle) * dynR * half;

      // Radial brightness falloff: hottest right at the jagged rim, decaying to black
      const rimGlow = hubClamp(1 - Math.abs(distFromRim) / 0.14, 0, 1);
      const outerFade = hubClamp(1 - (dynR - openRadius) / (0.98 - openRadius), 0, 1);
      const alpha = hubClamp(outerFade * (0.28 + rimGlow * 0.72) * (1 + h * 0.28), 0.05, 1);

      let r = 57, gr = 211, b = 83;
      if (rimGlow > 0.55) {
        const hot = (rimGlow - 0.55) / 0.45;
        r = Math.round(57 + (214 - 57) * hot);
        gr = Math.round(211 + (255 - 211) * hot);
        b = Math.round(83 + (220 - 83) * hot);
      }

      ctx.font = `700 ${g.size}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(${r},${gr},${b},${alpha.toFixed(3)})`;
      ctx.fillText(g.char, x, y);
    }
  }
}
