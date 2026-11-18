/**
 * ApexTracker - Gym Workout Log & Progression Module (Page 2)
 * Features:
 * - 3-Day Split Navigation (Chest & Tri, Back & Bi, Shoulder & Forearms)
 * - 15 Pre-populated core exercises with multi-set logging (Weight & Reps)
 * - Dynamic "+ Add Set" and remove set controls
 * - Week-over-Week (WoW) comparison badges (Prev: 80 kg x 8 reps)
 * - Real-time progression micro-indicators (▲ +5.0 kg / ▼ / ▬)
 * - Session save with volume calculation and auto-sync with habit #2 ("Did I go to gym or not?")
 */

import { storage, WORKOUT_SPLITS } from './storage.js';

export class WorkoutController {
  constructor(app) {
    this.app = app;
    this.currentSplitId = 'day1';
    this.activeSetsState = {}; // exerciseId -> array of sets [{ setNum, weight, reps, completed }]
    this.sessionDate = storage.formatDate();
    this.unit = storage.getSettings().weightUnit || 'kg';

    this.initElements();
    this.bindEvents();
    this.initSplitState(this.currentSplitId);
    this.render();
  }

  initElements() {
    this.splitTabsContainer = document.getElementById('workout-split-tabs');
    this.exercisesContainer = document.getElementById('workout-exercises-list');
    this.saveSessionBtn = document.getElementById('btn-save-workout-session');
    this.unitToggleBtn = document.getElementById('btn-toggle-weight-unit');
    this.historyToggleBtn = document.getElementById('btn-view-workout-history');
    this.splitTitleEl = document.getElementById('workout-split-title');
    this.splitSubtitleEl = document.getElementById('workout-split-subtitle');
    this.workoutDateInput = document.getElementById('workout-session-date');
    this.historyModal = document.getElementById('workout-history-modal');
    this.historyListEl = document.getElementById('workout-history-list');
    this.closeHistoryBtn = document.getElementById('btn-close-workout-history');

    if (this.workoutDateInput) {
      this.workoutDateInput.value = this.sessionDate;
    }
  }

  bindEvents() {
    // Split tabs delegation
    if (this.splitTabsContainer) {
      this.splitTabsContainer.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.split-tab-btn');
        if (tabBtn && tabBtn.dataset.split) {
          this.switchSplit(tabBtn.dataset.split);
        }
      });
    }

    // Date change
    if (this.workoutDateInput) {
      this.workoutDateInput.addEventListener('change', (e) => {
        this.sessionDate = e.target.value;
        this.render();
      });
    }

    // Weight Unit Toggle
    if (this.unitToggleBtn) {
      this.unitToggleBtn.addEventListener('click', () => {
        this.unit = this.unit === 'kg' ? 'lbs' : 'kg';
        storage.updateSettings({ weightUnit: this.unit });
        this.unitToggleBtn.textContent = `UNIT: ${this.unit.toUpperCase()}`;
        this.render();
      });
    }

    // Save Workout Session
    if (this.saveSessionBtn) {
      this.saveSessionBtn.addEventListener('click', () => this.handleSaveSession());
    }

    // History modal
    if (this.historyToggleBtn) {
      this.historyToggleBtn.addEventListener('click', () => this.openHistoryModal());
    }
    if (this.closeHistoryBtn) {
      this.closeHistoryBtn.addEventListener('click', () => this.closeHistoryModal());
    }

    // Storage updates
    storage.subscribe((event) => {
      if (event === 'sample_seeded' || event === 'backup_restored' || event === 'data_cleared') {
        this.initSplitState(this.currentSplitId);
        this.render();
      }
    });
  }

  switchSplit(splitId) {
    if (!WORKOUT_SPLITS[splitId]) return;
    this.currentSplitId = splitId;
    this.initSplitState(splitId);
    this.render();
  }

  initSplitState(splitId) {
    const split = WORKOUT_SPLITS[splitId];
    this.activeSetsState = {};

    split.exercises.forEach((ex) => {
      // Check previous performance to populate initial intelligent suggestions
      const prev = storage.getPreviousExercisePerformance(ex.id, this.sessionDate);
      const initialSets = [];
      const count = ex.defaultSets || 3;

      for (let s = 1; s <= count; s++) {
        let weight = '';
        let reps = '';
        if (prev && prev.allSets && prev.allSets[s - 1]) {
          weight = prev.allSets[s - 1].weight;
          reps = prev.allSets[s - 1].reps;
        } else if (prev && prev.topSet) {
          weight = prev.topSet.weight;
          reps = prev.topSet.reps;
        }

        initialSets.push({
          setNum: s,
          weight: weight,
          reps: reps,
          completed: false,
        });
      }
      this.activeSetsState[ex.id] = initialSets;
    });
  }

  render() {
    this.renderTabs();
    this.renderExercises();
    if (this.unitToggleBtn) {
      this.unitToggleBtn.textContent = `UNIT: ${this.unit.toUpperCase()}`;
    }
  }

  renderTabs() {
    if (!this.splitTabsContainer) return;
    const splitKeys = ['day1', 'day2', 'day3'];

    this.splitTabsContainer.innerHTML = splitKeys
      .map((key) => {
        const split = WORKOUT_SPLITS[key];
        const isActive = this.currentSplitId === key;
        return `
        <button type="button" class="split-tab-btn ${isActive ? 'active' : ''}" data-split="${split.id}">
          <span class="tab-day-tag">${key.toUpperCase()}</span>
          <span class="tab-split-name">${split.name}</span>
        </button>
      `;
      })
      .join('');

    const currentSplit = WORKOUT_SPLITS[this.currentSplitId];
    if (this.splitTitleEl) this.splitTitleEl.textContent = `${currentSplit.name.toUpperCase()}`;
    if (this.splitSubtitleEl) this.splitSubtitleEl.textContent = `TARGET: ${currentSplit.subtitle} • 5 COMPOUND PROTOCOLS`;
  }

  renderExercises() {
    if (!this.exercisesContainer) return;
    const split = WORKOUT_SPLITS[this.currentSplitId];
    this.exercisesContainer.innerHTML = '';

    split.exercises.forEach((ex, exIndex) => {
      const prevData = storage.getPreviousExercisePerformance(ex.id, this.sessionDate);
      const sets = this.activeSetsState[ex.id] || [];

      // Calculate current best working set to compare with previous
      const validSets = sets.filter((s) => Number(s.weight) > 0 && Number(s.reps) > 0);
      const currentMaxWeight = validSets.length > 0 ? Math.max(...validSets.map((s) => Number(s.weight))) : 0;

      // Calculate progression micro-indicator
      let wowBadgeHtml = '';
      let trendIndicatorHtml = '';

      if (prevData && prevData.topSet) {
        const prevWeight = Number(prevData.topSet.weight);
        const prevReps = Number(prevData.topSet.reps);
        const prevDateStr = new Date(prevData.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        wowBadgeHtml = `
          <div class="wow-badge">
            <span class="wow-label">PREV (${prevDateStr}):</span>
            <span class="wow-stat">${prevWeight} ${this.unit} &times; ${prevReps} reps</span>
          </div>
        `;

        if (currentMaxWeight > 0) {
          const delta = currentMaxWeight - prevWeight;
          const percent = prevWeight > 0 ? Math.round((delta / prevWeight) * 100) : 0;

          if (delta > 0) {
            trendIndicatorHtml = `
              <div class="trend-indicator trend-up">
                <span class="trend-icon">▲</span>
                <span class="trend-text">+${delta} ${this.unit} (+${percent}%) OVERLOAD</span>
              </div>
            `;
          } else if (delta < 0) {
            trendIndicatorHtml = `
              <div class="trend-indicator trend-down">
                <span class="trend-icon">▼</span>
                <span class="trend-text">${delta} ${this.unit} (${percent}%)</span>
              </div>
            `;
          } else {
            trendIndicatorHtml = `
              <div class="trend-indicator trend-neutral">
                <span class="trend-icon">▬</span>
                <span class="trend-text">MATCHED PREVIOUS</span>
              </div>
            `;
          }
        }
      } else {
        wowBadgeHtml = `
          <div class="wow-badge baseline">
            <span class="wow-label">BASELINE PROTOCOL</span>
            <span class="wow-stat">First Logged Session</span>
          </div>
        `;
      }

      const card = document.createElement('div');
      card.className = 'exercise-card';
      card.dataset.exerciseId = ex.id;

      card.innerHTML = `
        <div class="exercise-card-header">
          <div class="exercise-info">
            <span class="exercise-index">#0${exIndex + 1}</span>
            <h3 class="exercise-name">${ex.name}</h3>
            <span class="exercise-muscle-tag">${ex.target}</span>
          </div>
          <div class="exercise-progression-meta">
            ${wowBadgeHtml}
            <div id="trend-${ex.id}">${trendIndicatorHtml}</div>
          </div>
        </div>

        <div class="sets-table-wrap">
          <div class="sets-table-head">
            <span class="col-set">SET</span>
            <span class="col-weight">WEIGHT (${this.unit.toUpperCase()})</span>
            <span class="col-reps">REPS</span>
            <span class="col-done">STATUS</span>
            <span class="col-action"></span>
          </div>
          <div class="sets-body" id="sets-body-${ex.id}">
            <!-- Set rows dynamically inserted -->
          </div>
        </div>

        <div class="exercise-card-footer">
          <button type="button" class="btn-add-set" data-exercise-id="${ex.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            ADD SET
          </button>
        </div>
      `;

      this.exercisesContainer.appendChild(card);
      this.renderSetsForExercise(ex.id, prevData);
    });

    // Attach listeners for adding sets
    this.exercisesContainer.querySelectorAll('.btn-add-set').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const exId = e.currentTarget.dataset.exerciseId;
        this.addSet(exId);
      });
    });
  }

  renderSetsForExercise(exerciseId, prevData) {
    const bodyEl = document.getElementById(`sets-body-${exerciseId}`);
    if (!bodyEl) return;
    const sets = this.activeSetsState[exerciseId] || [];

    bodyEl.innerHTML = sets
      .map((set, idx) => {
        return `
        <div class="set-row ${set.completed ? 'set-completed' : ''}" data-set-index="${idx}">
          <div class="col-set">
            <span class="set-number-badge">${set.setNum}</span>
          </div>
          <div class="col-weight">
            <input 
              type="number" 
              step="0.5" 
              min="0" 
              placeholder="0.0" 
              class="set-input set-weight-input" 
              data-field="weight" 
              value="${set.weight}"
            />
          </div>
          <div class="col-reps">
            <input 
              type="number" 
              step="1" 
              min="0" 
              placeholder="0" 
              class="set-input set-reps-input" 
              data-field="reps" 
              value="${set.reps}"
            />
          </div>
          <div class="col-done">
            <button type="button" class="set-check-btn ${set.completed ? 'checked' : ''}" data-set-index="${idx}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
          </div>
          <div class="col-action">
            ${
              sets.length > 1
                ? `
              <button type="button" class="btn-remove-set" data-exercise-id="${exerciseId}" data-set-index="${idx}" title="Remove Set">
                &times;
              </button>
            `
                : ''
            }
          </div>
        </div>
      `;
      })
      .join('');

    // Input listeners
    bodyEl.querySelectorAll('.set-input').forEach((input) => {
      input.addEventListener('input', (e) => {
        const row = e.target.closest('.set-row');
        const setIdx = Number(row.dataset.setIndex);
        const field = e.target.dataset.field;
        sets[setIdx][field] = e.target.value;
        this.updateExerciseTrend(exerciseId, prevData);
      });
    });

    // Check listeners
    bodyEl.querySelectorAll('.set-check-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const setIdx = Number(e.currentTarget.dataset.setIndex);
        sets[setIdx].completed = !sets[setIdx].completed;
        const row = bodyEl.querySelector(`[data-set-index="${setIdx}"]`);
        if (row) {
          row.classList.toggle('set-completed', sets[setIdx].completed);
          btn.classList.toggle('checked', sets[setIdx].completed);
        }
        if (sets[setIdx].completed && this.app) {
          this.app.playSound('check');
          this.app.vibrate(20);
        }
      });
    });

    // Remove set listeners
    bodyEl.querySelectorAll('.btn-remove-set').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const setIdx = Number(e.currentTarget.dataset.setIndex);
        this.removeSet(exerciseId, setIdx);
      });
    });
  }

  addSet(exerciseId) {
    const sets = this.activeSetsState[exerciseId] || [];
    const lastSet = sets[sets.length - 1];
    const newSetNum = sets.length + 1;

    sets.push({
      setNum: newSetNum,
      weight: lastSet ? lastSet.weight : '',
      reps: lastSet ? lastSet.reps : '',
      completed: false,
    });

    const prevData = storage.getPreviousExercisePerformance(exerciseId, this.sessionDate);
    this.renderSetsForExercise(exerciseId, prevData);
  }

  removeSet(exerciseId, index) {
    const sets = this.activeSetsState[exerciseId] || [];
    if (sets.length <= 1) return;
    sets.splice(index, 1);
    // Renumber sets
    sets.forEach((s, idx) => (s.setNum = idx + 1));
    const prevData = storage.getPreviousExercisePerformance(exerciseId, this.sessionDate);
    this.renderSetsForExercise(exerciseId, prevData);
  }

  updateExerciseTrend(exerciseId, prevData) {
    const trendEl = document.getElementById(`trend-${exerciseId}`);
    if (!trendEl) return;

    const sets = this.activeSetsState[exerciseId] || [];
    const validSets = sets.filter((s) => Number(s.weight) > 0 && Number(s.reps) > 0);
    const currentMaxWeight = validSets.length > 0 ? Math.max(...validSets.map((s) => Number(s.weight))) : 0;

    if (!prevData || !prevData.topSet || currentMaxWeight <= 0) {
      trendEl.innerHTML = '';
      return;
    }

    const prevWeight = Number(prevData.topSet.weight);
    const delta = currentMaxWeight - prevWeight;
    const percent = prevWeight > 0 ? Math.round((delta / prevWeight) * 100) : 0;

    if (delta > 0) {
      trendEl.innerHTML = `
        <div class="trend-indicator trend-up">
          <span class="trend-icon">▲</span>
          <span class="trend-text">+${delta} ${this.unit} (+${percent}%) OVERLOAD</span>
        </div>
      `;
    } else if (delta < 0) {
      trendEl.innerHTML = `
        <div class="trend-indicator trend-down">
          <span class="trend-icon">▼</span>
          <span class="trend-text">${delta} ${this.unit} (${percent}%)</span>
        </div>
      `;
    } else {
      trendEl.innerHTML = `
        <div class="trend-indicator trend-neutral">
          <span class="trend-icon">▬</span>
          <span class="trend-text">MATCHED PREVIOUS</span>
        </div>
      `;
    }
  }

  handleSaveSession() {
    const split = WORKOUT_SPLITS[this.currentSplitId];
    const loggedExercises = [];
    let totalVolume = 0;
    let totalSets = 0;

    split.exercises.forEach((ex) => {
      const sets = this.activeSetsState[ex.id] || [];
      const validSets = sets
        .filter((s) => Number(s.weight) > 0 || Number(s.reps) > 0)
        .map((s) => ({
          setNum: s.setNum,
          weight: Number(s.weight || 0),
          reps: Number(s.reps || 0),
          completed: true,
        }));

      if (validSets.length > 0) {
        loggedExercises.push({
          id: ex.id,
          name: ex.name,
          target: ex.target,
          sets: validSets,
        });

        validSets.forEach((s) => {
          totalVolume += s.weight * s.reps;
          totalSets += 1;
        });
      }
    });

    if (loggedExercises.length === 0) {
      if (this.app) {
        this.app.showToast('Please enter at least one set with weight & reps', 'error');
      }
      return;
    }

    const session = storage.saveWorkoutSession({
      date: this.sessionDate,
      splitId: split.id,
      splitName: split.name,
      exercises: loggedExercises,
      duration: 50,
      notes: `${split.name} protocol completed. Total volume: ${totalVolume.toLocaleString()} ${this.unit}.`,
    });

    if (this.app) {
      this.app.triggerConfetti();
      this.app.showToast(
        `⚡ WORKOUT SAVED: ${split.name} logged (${totalSets} sets, ${totalVolume.toLocaleString()} ${this.unit} vol)! Habit #2 Auto-Checked!`,
        'success'
      );
      this.app.playSound('success');
    }

    this.render();
  }

  openHistoryModal() {
    if (!this.historyModal || !this.historyListEl) return;
    const allWorkouts = storage.getAllWorkouts();

    if (allWorkouts.length === 0) {
      this.historyListEl.innerHTML = `
        <div class="empty-state">
          <p>No workout sessions logged yet.</p>
          <span class="empty-hint">Log your first session or load sample data in settings!</span>
        </div>
      `;
    } else {
      this.historyListEl.innerHTML = allWorkouts
        .map((session) => {
          const dateStr = new Date(session.date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });

          let volume = 0;
          let totalSets = 0;
          (session.exercises || []).forEach((ex) => {
            (ex.sets || []).forEach((s) => {
              volume += Number(s.weight || 0) * Number(s.reps || 0);
              totalSets++;
            });
          });

          const exercisesSummary = (session.exercises || [])
            .map((ex) => {
              const bestSet = (ex.sets || []).reduce(
                (max, s) => (Number(s.weight) > Number(max.weight || 0) ? s : max),
                {}
              );
              return `
              <div class="history-exercise-line">
                <span class="history-ex-name">${ex.name}</span>
                <span class="history-ex-stat">${ex.sets.length} sets (Top: ${bestSet.weight || 0} ${this.unit} &times; ${bestSet.reps || 0})</span>
              </div>
            `;
            })
            .join('');

          return `
            <div class="history-session-card">
              <div class="history-session-header">
                <div>
                  <span class="history-session-split">${session.splitName}</span>
                  <span class="history-session-date">${dateStr}</span>
                </div>
                <div class="history-volume-badge">
                  <span class="vol-label">VOLUME</span>
                  <span class="vol-num">${volume.toLocaleString()} ${this.unit}</span>
                </div>
              </div>
              <div class="history-exercises-wrap">
                ${exercisesSummary}
              </div>
              <div class="history-footer">
                <button type="button" class="btn-delete-workout" data-session-id="${session.id}">
                  Delete Log
                </button>
              </div>
            </div>
          `;
        })
        .join('');

      this.historyListEl.querySelectorAll('.btn-delete-workout').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.dataset.sessionId;
          if (confirm('Delete this workout log?')) {
            storage.deleteWorkoutSession(id);
            this.openHistoryModal();
          }
        });
      });
    }

    this.historyModal.showModal();
  }

  closeHistoryModal() {
    if (this.historyModal) {
      this.historyModal.close();
    }
  }
}
