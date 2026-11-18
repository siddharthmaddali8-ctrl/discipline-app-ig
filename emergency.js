/**
 * Mutthi Police — Emergency Urge Interception Controller
 * 60-second Box Breathing visual guide, reality check quotes,
 * physical action prompts, and victory logging (+50 XP).
 */

import { storage } from './storage.js';

export class EmergencyController {
  constructor(app) {
    this.app = app;
    this.modal = null;
    this.breathPhase = 'idle'; // 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'idle'
    this.breathInterval = null;
    this.countdownInterval = null;
    this.totalSeconds = 60;
    this.remainingSeconds = 60;
    this.phaseSeconds = 0;
    this.currentQuoteIndex = 0;
    this.quotes = [
      "That 5-second dopamine rush will cost you 30 days of self-respect. Walk away.",
      "Your discipline is your identity. Every urge you defeat makes you harder to break.",
      "The version of you 90 days from now is watching. Don't let him down.",
      "You are not your impulses. You are the man who controls them.",
      "Pain of discipline weighs grams. Pain of regret weighs tons.",
      "Every champion in history has sat exactly where you are right now. The ones who won — got up.",
      "A momentary weakness resets everything you have built. Is it worth it?",
      "This craving will pass in 90 seconds whether you give in or not. Outlast it.",
      "You didn't come this far to only come this far. LOCK IN.",
      "Cold water. 20 pushups. The urge will be gone before you finish.",
    ];

    this.initModal();
    this.initHeaderButton();
  }

  initModal() {
    this.modal = document.getElementById('modal-emergency-urge');
    if (!this.modal) return;

    // Elements
    this.breathCircle = document.getElementById('breath-circle');
    this.breathPhaseLabel = document.getElementById('breath-phase-label');
    this.breathTimer = document.getElementById('breath-phase-timer');
    this.countdownEl = document.getElementById('urge-countdown');
    this.quoteEl = document.getElementById('urge-quote-text');
    this.victoryBtn = document.getElementById('btn-beat-urge');
    this.closeBtn = document.getElementById('btn-close-urge');
    this.nextQuoteBtn = document.getElementById('btn-next-quote');
    this.physicalChallenge = document.getElementById('urge-physical-challenge');

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.closeEmergency());
    }

    if (this.victoryBtn) {
      this.victoryBtn.addEventListener('click', () => this.handleVictory());
    }

    if (this.nextQuoteBtn) {
      this.nextQuoteBtn.addEventListener('click', () => this.nextQuote());
    }

    // Physical challenge buttons
    if (this.physicalChallenge) {
      this.physicalChallenge.querySelectorAll('[data-challenge]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const challenge = e.currentTarget.dataset.challenge;
          this.app.showToast(`Challenge accepted: ${challenge}. GO NOW!`, 'warning');
          this.app.playAudio('check');
        });
      });
    }
  }

  initHeaderButton() {
    const panicBtn = document.getElementById('btn-panic-urge');
    if (panicBtn) {
      panicBtn.addEventListener('click', () => this.openEmergency());
    }

    // Keyboard shortcut E
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key.toLowerCase() === 'e') this.openEmergency();
    });
  }

  openEmergency() {
    if (!this.modal) return;
    this.remainingSeconds = this.totalSeconds;
    this.currentQuoteIndex = Math.floor(Math.random() * this.quotes.length);
    this.renderQuote();
    this.modal.showModal();
    this.app.playAudio('reset'); // grounding bass tone
    this.startBreathing();
    this.startCountdown();
  }

  closeEmergency() {
    if (!this.modal) return;
    this.stopBreathing();
    this.stopCountdown();
    this.modal.close();
  }

  startBreathing() {
    this.stopBreathing();
    const phases = [
      { name: 'INHALE', duration: 4, class: 'breath-expand', label: 'Breathe In...' },
      { name: 'HOLD', duration: 4, class: 'breath-hold', label: 'Hold...' },
      { name: 'EXHALE', duration: 4, class: 'breath-contract', label: 'Breathe Out...' },
      { name: 'HOLD', duration: 4, class: 'breath-hold2', label: 'Hold...' },
    ];
    let phaseIdx = 0;
    let phaseElapsed = 0;

    const tick = () => {
      const phase = phases[phaseIdx];
      phaseElapsed++;

      // Update circle class
      if (this.breathCircle) {
        this.breathCircle.className = 'breath-circle ' + phase.class;
      }
      if (this.breathPhaseLabel) this.breathPhaseLabel.textContent = phase.name;
      if (this.breathTimer) {
        this.breathTimer.textContent = `${phase.duration - phaseElapsed + 1}s`;
      }

      if (phaseElapsed >= phase.duration) {
        phaseIdx = (phaseIdx + 1) % phases.length;
        phaseElapsed = 0;
      }
    };

    // Kick off first frame immediately
    tick();
    this.breathInterval = setInterval(tick, 1000);
  }

  stopBreathing() {
    if (this.breathInterval) {
      clearInterval(this.breathInterval);
      this.breathInterval = null;
    }
    if (this.breathCircle) {
      this.breathCircle.className = 'breath-circle breath-idle';
    }
    if (this.breathPhaseLabel) this.breathPhaseLabel.textContent = 'READY';
    if (this.breathTimer) this.breathTimer.textContent = '';
  }

  startCountdown() {
    this.stopCountdown();
    this.remainingSeconds = this.totalSeconds;
    this.updateCountdownDisplay();

    this.countdownInterval = setInterval(() => {
      this.remainingSeconds--;
      this.updateCountdownDisplay();

      // Rotate quotes every 15 seconds
      if (this.remainingSeconds % 15 === 0 && this.remainingSeconds > 0) {
        this.nextQuote();
      }

      if (this.remainingSeconds <= 0) {
        this.stopCountdown();
        if (this.countdownEl) {
          this.countdownEl.textContent = '✅ PROTOCOL COMPLETE';
          this.countdownEl.style.color = '#39d353';
        }
      }
    }, 1000);
  }

  stopCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  updateCountdownDisplay() {
    if (this.countdownEl) {
      const m = Math.floor(this.remainingSeconds / 60);
      const s = this.remainingSeconds % 60;
      this.countdownEl.textContent = `${m}:${String(s).padStart(2, '0')} remaining`;
    }
  }

  nextQuote() {
    this.currentQuoteIndex = (this.currentQuoteIndex + 1) % this.quotes.length;
    this.renderQuote();
  }

  renderQuote() {
    if (this.quoteEl) {
      this.quoteEl.style.opacity = '0';
      setTimeout(() => {
        this.quoteEl.textContent = `"${this.quotes[this.currentQuoteIndex]}"`;
        this.quoteEl.style.opacity = '1';
      }, 200);
    }
  }

  handleVictory() {
    this.stopBreathing();
    this.stopCountdown();

    // Log urge interception
    const xpAwarded = storage.logUrgeInterception();

    this.modal.close();
    this.app.playAudio('streak');
    this.app.vibrate(60);
    this.app.triggerConfetti();
    this.app.showToast(`🛡️ URGE DESTROYED! +${xpAwarded} XP awarded. You are unbreakable.`, 'success');

    // Notify for badge/rank re-render
    storage.notify('xp_updated', { source: 'urge_interception', xpAwarded });
  }
}
