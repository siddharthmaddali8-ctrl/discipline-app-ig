/**
 * ApexTracker - Main Application Controller
 * Manages routing, audio feedback, confetti engine, toasts, modals, and PWA registration.
 */

import { storage } from './storage.js';
import { DashboardController } from './dashboard.js';
import { WorkoutController } from './workout.js';
import { NotewallController } from './notewall.js';
import { AnalyticsController } from './analytics.js';
import { NutritionController } from './nutrition.js';
import { EmergencyController } from './emergency.js';
import { PhysiqueController } from './physique.js';
import { RanksController } from './ranks.js';

class ApexTrackerApp {
  constructor() {
    this.currentView = 'dashboard';
    this.controllers = {};
    this.audioCtx = null;
    this.deferredInstallPrompt = null;

    this.initAudio();
    this.initViews();
    this.initModals();
    this.initSettingsModal();
    this.initAddHabitModal();
    this.initToasts();
    this.initKeyboardShortcuts();
    this.initPWA();
    this.initConfetti();
  }

  playAudio(type) {
    this.playSound(type);
  }



  // --- AUDIO SYNTHESIZER (Pure Web Audio API - Zero External Files) ---
  initAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      // Lazy init on first user interaction
      const startAudio = () => {
        if (!this.audioCtx) {
          this.audioCtx = new AudioContext();
        }
        window.removeEventListener('click', startAudio);
        window.removeEventListener('keydown', startAudio);
      };
      window.addEventListener('click', startAudio, { once: true });
      window.addEventListener('keydown', startAudio, { once: true });
    }
  }

  playSound(type) {
    const settings = storage.getSettings();
    if (!settings.soundEnabled) return;

    try {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.audioCtx = new AudioContext();
      }
      if (!this.audioCtx || this.audioCtx.state === 'suspended') {
        this.audioCtx?.resume();
      }
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;

      if (type === 'check') {
        // Cyber chirp - frequency sweep with harmonic sparkle
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(700, now);
        osc1.frequency.exponentialRampToValueAtTime(1400, now + 0.07);
        osc2.frequency.setValueAtTime(1400, now);
        osc2.frequency.exponentialRampToValueAtTime(2800, now + 0.07);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.09);
        osc2.stop(now + 0.09);
      } else if (type === 'nav' || type === 'click') {
        // Crisp tactile sci-fi UI blip
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.035);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
      } else if (type === 'success' || type === 'streak') {
        // Cyberpunk synth chord arpeggio
        [440, 659.25, 880, 1318.51].forEach((freq, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * 0.04);
          gain.gain.setValueAtTime(0.12, now + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.35);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 0.35);
        });
      } else if (type === 'reset') {
        // Deep warning bass drop & distortion
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {
      // Audio not permitted or failed
    }
  }

  vibrate(ms = 30) {
    const settings = storage.getSettings();
    if (settings.vibrateEnabled && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  }

  // --- VIEW ROUTER ---
  initViews() {
    this.controllers.dashboard = new DashboardController(this);
    this.controllers.workout = new WorkoutController(this);
    this.controllers.notewall = new NotewallController(this);
    this.controllers.analytics = new AnalyticsController(this);
    this.controllers.nutrition = new NutritionController(this);
    this.controllers.emergency = new EmergencyController(this);
    this.controllers.physique = new PhysiqueController(this);
    this.controllers.ranks = new RanksController(this);

    // Nav buttons
    const navButtons = document.querySelectorAll('[data-nav-target]');
    navButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const targetView = e.currentTarget.dataset.navTarget;
        this.navigateTo(targetView);
      });
    });

    // Wire intro page enter triggers
    const introImageBtn = document.getElementById('btn-intro-image');
    if (introImageBtn) {
      introImageBtn.addEventListener('click', () => {
        this.playAudio('check');
        this.vibrate(40);
        this.navigateTo('dashboard');
        this.showToast('Welcome to Mutthi Police HQ. Protocol active.', 'success');
      });
    }

    const introEnterBtn = document.getElementById('btn-intro-enter');
    if (introEnterBtn) {
      introEnterBtn.addEventListener('click', () => {
        this.playAudio('check');
        this.vibrate(40);
        this.navigateTo('dashboard');
        this.showToast('Welcome to Mutthi Police HQ. Protocol active.', 'success');
      });
    }

    // Check URL hash if present
    const hash = window.location.hash.replace('#', '');
    if (['intro', 'dashboard', 'workout', 'notewall', 'analytics', 'nutrition', 'physique', 'ranks'].includes(hash)) {
      this.navigateTo(hash);
    } else {
      this.navigateTo('intro');
    }

    window.addEventListener('popstate', () => {
      const currentHash = window.location.hash.replace('#', '') || 'dashboard';
      if (['intro', 'dashboard', 'workout', 'notewall', 'analytics', 'nutrition', 'physique', 'ranks'].includes(currentHash)) {
        this.navigateTo(currentHash, false);
      }
    });
  }

  navigateTo(viewName, pushState = true) {
    if (!['intro', 'dashboard', 'workout', 'notewall', 'analytics', 'nutrition', 'physique', 'ranks'].includes(viewName)) return;

    this.currentView = viewName;
    this.playAudio('nav');
    if (pushState) {
      history.pushState(null, '', `#${viewName}`);
    }

    // Toggle view containers
    document.querySelectorAll('.app-view').forEach((section) => {
      const isTarget = section.id === `view-${viewName}`;
      section.classList.toggle('active', isTarget);
    });

    // Toggle nav active states (top navbar & mobile dock)
    document.querySelectorAll('[data-nav-target]').forEach((btn) => {
      const isTarget = btn.dataset.navTarget === viewName;
      btn.classList.toggle('active', isTarget);
    });

    // Re-render controller
    if (this.controllers[viewName]?.render) {
      this.controllers[viewName].render();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --- MODALS ---
  initModals() {
    // Reset Streak Modal
    this.resetModal = document.getElementById('modal-reset-streak');
    this.confirmResetBtn = document.getElementById('btn-confirm-streak-reset');
    this.cancelResetBtn = document.getElementById('btn-cancel-streak-reset');
    this.resetStreakWarnEl = document.getElementById('reset-streak-warning-num');

    if (this.cancelResetBtn && this.resetModal) {
      this.cancelResetBtn.addEventListener('click', () => {
        this.resetModal.close();
      });
    }

    if (this.confirmResetBtn && this.resetModal) {
      this.confirmResetBtn.addEventListener('click', () => {
        this.executeStreakReset();
      });
    }
  }

  openResetModal() {
    const streak = storage.getStreakData().currentStreak;
    if (this.resetStreakWarnEl) {
      this.resetStreakWarnEl.textContent = `${streak} ${streak === 1 ? 'DAY' : 'DAYS'}`;
    }
    if (this.resetModal) {
      this.resetModal.showModal();
    }
  }

  executeStreakReset() {
    const streakData = storage.resetGoonStreak('Manual reset from dashboard');
    if (this.resetModal) this.resetModal.close();

    this.playSound('reset');
    this.vibrate([60, 50, 60]);
    this.showToast('⚠️ Streak counter has been reset to 0. Reset the baseline & rise again.', 'error');
  }

  // --- SETTINGS / BACKUP / SEED MODAL ---
  initSettingsModal() {
    this.settingsModal = document.getElementById('modal-settings');
    this.openSettingsBtn = document.getElementById('btn-open-settings');
    this.closeSettingsBtn = document.getElementById('btn-close-settings');

    this.btnExport = document.getElementById('btn-export-backup');
    this.btnImportTrigger = document.getElementById('btn-import-backup-trigger');
    this.fileImportInput = document.getElementById('file-import-input');
    this.btnSeedData = document.getElementById('btn-seed-sample-data');
    this.btnClearData = document.getElementById('btn-clear-all-data');

    if (this.openSettingsBtn && this.settingsModal) {
      this.openSettingsBtn.addEventListener('click', () => this.settingsModal.showModal());
    }
    if (this.closeSettingsBtn && this.settingsModal) {
      this.closeSettingsBtn.addEventListener('click', () => this.settingsModal.close());
    }

    // Export Backup
    if (this.btnExport) {
      this.btnExport.addEventListener('click', () => {
        const json = storage.exportBackupJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateStr = storage.formatDate();
        a.href = url;
        a.download = `ApexTracker-backup-${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('✅ Full JSON backup downloaded!', 'success');
      });
    }

    // Import Backup
    if (this.btnImportTrigger && this.fileImportInput) {
      this.btnImportTrigger.addEventListener('click', () => {
        this.fileImportInput.click();
      });

      this.fileImportInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target.result;
          const result = storage.importBackupJSON(content);
          if (result.success) {
            this.showToast('✅ Data successfully restored from backup!', 'success');
            if (this.settingsModal) this.settingsModal.close();
          } else {
            this.showToast(`❌ Backup restore failed: ${result.error}`, 'error');
          }
          this.fileImportInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    // Seed Sample Data (60 days)
    if (this.btnSeedData) {
      this.btnSeedData.addEventListener('click', () => {
        const confirmed = confirm(
          'Load realistic 60-day historical sample data?\n\nThis will populate your 365-day activity heatmap, 15+ past workout sessions with progression overloads, and past reflections!'
        );
        if (confirmed) {
          storage.seedSampleData();
          this.triggerConfetti();
          this.showToast('⚡ 60 Days of sample activity and workout progressions loaded!', 'success');
          if (this.settingsModal) this.settingsModal.close();
        }
      });
    }

    // Clear All Data
    if (this.btnClearData) {
      this.btnClearData.addEventListener('click', () => {
        const confirmed = confirm('⚠️ ARE YOU ABSOLUTELY SURE?\n\nThis will wipe all habit records, workouts, streaks, and journal notes.');
        if (confirmed) {
          storage.clearAllData();
          this.showToast('⚠️ All data wiped. Fresh slate initialized.', 'info');
          if (this.settingsModal) this.settingsModal.close();
        }
      });
    }
  }

  // --- ADD CUSTOM DISCIPLINE MODAL ---
  initAddHabitModal() {
    this.addHabitModal = document.getElementById('modal-add-habit');
    this.formAddHabit = document.getElementById('form-add-habit');
    this.inputHabitLabel = document.getElementById('input-habit-label');
    this.btnCloseAddHabit = document.getElementById('btn-close-add-habit');
    this.btnCancelAddHabit = document.getElementById('btn-cancel-add-habit');

    if (this.btnCloseAddHabit && this.addHabitModal) {
      this.btnCloseAddHabit.addEventListener('click', () => this.addHabitModal.close());
    }

    if (this.btnCancelAddHabit && this.addHabitModal) {
      this.btnCancelAddHabit.addEventListener('click', () => this.addHabitModal.close());
    }

    if (this.formAddHabit) {
      this.formAddHabit.addEventListener('submit', (e) => {
        e.preventDefault();
        const label = (this.inputHabitLabel?.value || '').trim();
        if (!label) return;

        const created = storage.addCustomHabit(label);
        if (created) {
          if (this.inputHabitLabel) this.inputHabitLabel.value = '';
          if (this.addHabitModal) this.addHabitModal.close();
          this.playSound('success');
          this.triggerConfetti();
          this.showToast(`🎯 Discipline "${label}" activated!`, 'success');
        }
      });
    }
  }

  openAddHabitModal() {
    if (!this.addHabitModal) return;
    if (this.inputHabitLabel) this.inputHabitLabel.value = '';
    this.addHabitModal.showModal();
    setTimeout(() => {
      this.inputHabitLabel?.focus();
    }, 50);
  }

  // --- TOAST SYSTEM ---
  initToasts() {
    this.toastContainer = document.getElementById('toast-container');
  }

  showToast(message, type = 'info') {
    if (!this.toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `cyber-toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else {
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-message">${message}</div>
    `;

    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('toast-show');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // --- KEYBOARD SHORTCUTS ---
  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Don't trigger if user is typing in textarea or input
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === '0' || e.key.toLowerCase() === 'i') this.navigateTo('intro');
      if (e.key === '1') this.navigateTo('dashboard');
      if (e.key === '2') this.navigateTo('workout');
      if (e.key === '3') this.navigateTo('notewall');
      if (e.key === '4') this.navigateTo('analytics');
      if (e.key === '5' || e.key.toLowerCase() === 'n') this.navigateTo('nutrition');
      if (e.key === '6' || e.key.toLowerCase() === 'p') this.navigateTo('physique');
      if (e.key === '7' || e.key.toLowerCase() === 'r') this.navigateTo('ranks');

      if (this.currentView === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.playAudio('check');
        this.navigateTo('dashboard');
        this.showToast('Welcome to Mutthi Police HQ. Protocol active.', 'success');
      }
    });
  }

  // --- PROGRESSIVE WEB APP (PWA) ---
  initPWA() {
    // Register Service Worker if supported
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js')
          .then((reg) => console.log('ApexTracker Service Worker registered:', reg.scope))
          .catch((err) => console.log('Service Worker registration skipped/failed:', err));
      });
    }

    const installBtn = document.getElementById('btn-pwa-install');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      if (installBtn) {
        installBtn.style.display = 'inline-flex';
        installBtn.addEventListener('click', () => {
          if (this.deferredInstallPrompt) {
            this.deferredInstallPrompt.prompt();
            this.deferredInstallPrompt.userChoice.then(() => {
              this.deferredInstallPrompt = null;
              installBtn.style.display = 'none';
            });
          }
        });
      }
    });
  }

  // --- CONFETTI PARTICLE ENGINE (Self-Contained Canvas) ---
  initConfetti() {
    this.canvas = document.getElementById('confetti-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.isAnimating = false;

    window.addEventListener('resize', () => this.resizeCanvas());
    this.resizeCanvas();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  triggerConfetti() {
    if (!this.canvas || !this.ctx) return;
    this.resizeCanvas();

    const colors = ['#10B981', '#22C55E', '#06B6D4', '#38BDF8', '#F59E0B', '#FFFFFF'];
    const count = 75;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.4,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.7) * 16,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01,
      });
    }

    if (!this.isAnimating) {
      this.isAnimating = true;
      this.animateConfetti();
    }
  }

  animateConfetti() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // gravity
      p.rotation += p.vr;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > this.canvas.height) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.animateConfetti());
    } else {
      this.isAnimating = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.ApexApp = new ApexTrackerApp();
});
