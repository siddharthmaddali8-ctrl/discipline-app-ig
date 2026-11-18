/**
 * ApexTracker - Dashboard Module (Page 1)
 * Manages streak counter, core habit checklist, and 365-day GitHub-style heatmap.
 */

import { storage, CORE_HABITS, RPG_RANKS, BADGE_DEFS } from './storage.js';

export class DashboardController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('view-dashboard');
    this.selectedDate = storage.formatDate();
    this.initElements();
    this.bindEvents();
    this.render();
  }

  initElements() {
    this.dateDisplay = document.getElementById('header-current-date');
    this.quoteDisplay = document.getElementById('header-motivational-metric');
    this.streakNumberEl = document.getElementById('streak-count-number');
    this.streakTierBadgeEl = document.getElementById('streak-tier-badge');
    this.streakBestEl = document.getElementById('streak-best-record');
    this.resetStreakBtn = document.getElementById('btn-reset-streak');
    this.habitListEl = document.getElementById('daily-habits-list');
    this.dailyProgressRing = document.getElementById('daily-progress-ring');
    this.dailyProgressText = document.getElementById('daily-progress-text');
    this.heatmapGridEl = document.getElementById('heatmap-grid');
    this.heatmapMonthsEl = document.getElementById('heatmap-months');
    this.heatmapTooltip = document.getElementById('heatmap-tooltip');
    this.btnAddHabit = document.getElementById('btn-add-custom-habit');
    this.habitsCounterBadge = document.getElementById('habits-counter-badge');
    this.rpgRankIconEl = document.getElementById('rpg-rank-icon');
    this.rpgRankTitleEl = document.getElementById('rpg-rank-title');
    this.rpgXpTextEl = document.getElementById('rpg-xp-text');
    this.rpgProgressBarEl = document.getElementById('rpg-progress-bar');
    this.rpgNextRankTextEl = document.getElementById('rpg-next-rank-text');
    this.rpgBadgeGridEl = document.getElementById('rpg-badge-grid');
    this.rpgUrgesCountEl = document.getElementById('rpg-urges-count');
    this.btnViewRanksCodex = document.getElementById('btn-view-ranks-codex');
  }

  bindEvents() {
    // Reset streak button
    if (this.resetStreakBtn) {
      this.resetStreakBtn.addEventListener('click', () => {
        this.app.openResetModal();
      });
    }

    // Add custom habit button
    if (this.btnAddHabit) {
      if (this.btnViewRanksCodex) {
      this.btnViewRanksCodex.addEventListener('click', () => {
        if (this.app) this.app.navigateTo('ranks');
      });
    }

    this.btnAddHabit.addEventListener('click', () => {
        if (this.app && this.app.openAddHabitModal) {
          this.app.openAddHabitModal();
        }
      });
    }

    // Subscribe to storage updates
    storage.subscribe((event) => {
      if (
        event === 'habits_updated' ||
        event === 'custom_habits_updated' ||
        event === 'streak_updated' ||
        event === 'streak_reset' ||
        event === 'sample_seeded' ||
        event === 'backup_restored' ||
        event === 'data_cleared' ||
        event === 'workout_saved' ||
        event === 'xp_updated' ||
        event === 'badges_updated' ||
        event === 'nutrition_updated'
      ) {
        this.render();
      }
    });

    // Heatmap tooltip handling
    if (this.heatmapGridEl) {
      this.heatmapGridEl.addEventListener('mousemove', (e) => this.handleHeatmapHover(e));
      this.heatmapGridEl.addEventListener('mouseleave', () => this.hideHeatmapTooltip());
      this.heatmapGridEl.addEventListener('click', (e) => this.handleHeatmapClick(e));
    }
  }

  render() {
    this.renderHeader();
    this.renderStreakTile();
    this.renderRPG();
    this.renderHabits();
    this.renderHeatmap();
  }

  renderRPG() {
    // Check and award badges first
    storage.checkAndAwardBadges();

    const rankInfo = storage.getCurrentRank();
    const { rank, nextRank, totalXP, progressXP, rangeXP, progressPct } = rankInfo;
    const xpData = storage.getXPData();
    const unlockedBadges = storage.getUnlockedBadges();

    // Rank Icon & Title
    if (this.rpgRankIconEl) this.rpgRankIconEl.textContent = rank.icon;
    if (this.rpgRankTitleEl) {
      this.rpgRankTitleEl.textContent = rank.label.toUpperCase();
      this.rpgRankTitleEl.style.color = rank.color;
    }

    // Total XP Text
    if (this.rpgXpTextEl) {
      this.rpgXpTextEl.textContent = `${totalXP.toLocaleString()} XP`;
    }

    // Progress Bar
    if (this.rpgProgressBarEl) {
      this.rpgProgressBarEl.style.width = `${progressPct}%`;
      this.rpgProgressBarEl.style.backgroundColor = rank.color;
    }

    // Next Rank Info
    if (this.rpgNextRankTextEl) {
      if (nextRank) {
        const remaining = nextRank.minXP - totalXP;
        this.rpgNextRankTextEl.textContent = `${remaining} XP to ${nextRank.icon} ${nextRank.label} (${progressPct}%)`;
      } else {
        this.rpgNextRankTextEl.textContent = `MAX RANK ACHIEVED 👑 (TITAN)`;
      }
    }

    // Urges Count
    if (this.rpgUrgesCountEl) {
      this.rpgUrgesCountEl.textContent = `${xpData.urgesIntercepted || 0} DEFEATED`;
    }

    // Badges Showcase
    if (this.rpgBadgeGridEl) {
      this.rpgBadgeGridEl.innerHTML = BADGE_DEFS.map((badge) => {
        const isUnlocked = !!unlockedBadges[badge.id];
        return `
          <div class="rpg-badge-card ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}" title="${badge.desc}">
            <div class="rpg-badge-icon">${badge.icon}</div>
            <div class="rpg-badge-info">
              <div class="rpg-badge-name">${badge.label}</div>
              <div class="rpg-badge-desc">${badge.desc}</div>
              <div class="rpg-badge-status">${isUnlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  renderHeader() {
    const today = new Date();
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    if (this.dateDisplay) {
      this.dateDisplay.textContent = today.toLocaleDateString('en-US', options).toUpperCase();
    }

    const { completed, total, percentage } = storage.getCompletionRate(this.selectedDate);
    if (this.quoteDisplay) {
      if (completed === 6) {
        this.quoteDisplay.innerHTML = `<span style="color: var(--color-success-fg); font-weight: 600;">⚡ 6/6 EXECUTED</span> &bull; 100% UNBROKEN PROTOCOL`;
      } else if (completed >= 4) {
        this.quoteDisplay.innerHTML = `<span style="color: var(--color-accent-fg); font-weight: 600;">⚡ ${completed}/${total} EXECUTED</span> &bull; ${percentage}% CONSISTENCY`;
      } else if (completed > 0) {
        this.quoteDisplay.innerHTML = `<span>⚡ ${completed}/${total} IN PROGRESS</span> &bull; LOCK IN TODAY'S WIN`;
      } else {
        this.quoteDisplay.innerHTML = `<span style="color: var(--color-fg-muted);">⚡ 0/6 COMMITTED</span> &bull; NO RELAPSE, DISCIPLINE FIRST`;
      }
    }
  }

  renderStreakTile() {
    const streakData = storage.getStreakData();
    const tier = storage.getStreakTier(streakData.currentStreak);

    if (this.streakNumberEl) {
      this.streakNumberEl.textContent = streakData.currentStreak;
      this.streakNumberEl.style.textShadow = 'none';
    }

    if (this.streakTierBadgeEl) {
      this.streakTierBadgeEl.textContent = tier.title.toUpperCase();
      this.streakTierBadgeEl.style.borderColor = 'rgba(56, 139, 253, 0.4)';
      this.streakTierBadgeEl.style.backgroundColor = 'rgba(56, 139, 253, 0.15)';
      this.streakTierBadgeEl.style.color = '#58a6ff';
    }

    if (this.streakBestEl) {
      this.streakBestEl.textContent = `ALL-TIME BEST: ${streakData.bestStreak || streakData.currentStreak} DAYS`;
    }
  }

  renderHabits() {
    if (!this.habitListEl) return;

    const habits = storage.getHabits(this.selectedDate);
    const activeHabits = storage.getActiveHabits();
    const { completed, total, percentage } = storage.getCompletionRate(this.selectedDate);

    // Update counter badge if present
    if (this.habitsCounterBadge) {
      this.habitsCounterBadge.textContent = `${total} Disciplines`;
    }

    // Update GitHub style progress bar
    if (this.dailyProgressText) {
      this.dailyProgressText.innerHTML = `<strong>${completed} of ${total}</strong> completed (${percentage}%)`;
    }

    if (this.dailyProgressRing) {
      this.dailyProgressRing.style.width = `${percentage}%`;
    }

    this.habitListEl.innerHTML = '';

    activeHabits.forEach((habit, index) => {
      const isChecked = Boolean(habits[habit.id]);
      const isCustom = habit.isCustom || habit.id.startsWith('custom_');
      const card = document.createElement('div');
      card.className = `habit-task-row ${isChecked ? 'is-completed' : ''}`;
      card.setAttribute('data-habit-id', habit.id);

      const hintText = habit.syncStreak
        ? '🔥 Auto-synced with streak counter'
        : habit.syncWorkout
        ? '🏋️ Auto-checked when workout logged'
        : isCustom
        ? '🎯 Custom discipline'
        : 'Daily discipline protocol';

      card.innerHTML = `
        <div class="habit-task-left">
          <div class="gh-checkbox ${isChecked ? 'checked' : ''}" aria-label="Toggle ${habit.label}">
            <svg viewBox="0 0 16 16" fill="currentColor">
              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"></path>
            </svg>
          </div>
          <div class="habit-task-info">
            <span class="habit-task-title">${habit.label}</span>
            <span class="habit-task-hint">${hintText}</span>
          </div>
        </div>
        <div class="habit-task-actions">
          <span class="habit-index-tag">#${String(index + 1).padStart(2, '0')}</span>
          ${
            isCustom
              ? `<button type="button" class="habit-delete-btn" data-habit-id="${habit.id}" title="Remove discipline" aria-label="Remove discipline">
                  <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12">
                    <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"></path>
                  </svg>
                </button>`
              : ''
          }
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.habit-delete-btn')) {
          e.stopPropagation();
          this.handleDeleteCustomHabit(habit.id, habit.label);
          return;
        }
        this.handleHabitToggle(habit.id);
      });

      this.habitListEl.appendChild(card);
    });

    // Add inline "+ Add Custom Discipline" trigger row
    const addRow = document.createElement('div');
    addRow.className = 'habit-add-row';
    addRow.id = 'habit-add-row-trigger';
    addRow.innerHTML = `
      <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
        <path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z"></path>
      </svg>
      <span>Add Custom Discipline</span>
    `;
    addRow.addEventListener('click', () => {
      if (this.app && this.app.openAddHabitModal) {
        this.app.openAddHabitModal();
      }
    });
    this.habitListEl.appendChild(addRow);
  }

  handleDeleteCustomHabit(habitId, label) {
    const confirmed = confirm(`Remove discipline "${label}"?`);
    if (confirmed) {
      storage.deleteCustomHabit(habitId);
      if (this.app) {
        this.app.showToast(`Removed "${label}".`, 'info');
      }
      this.render();
    }
  }

  handleHabitToggle(habitId) {
    const updated = storage.toggleHabit(this.selectedDate, habitId);
    const isNowComplete = updated[habitId];

    if (this.app) {
      if (isNowComplete) {
        this.app.playSound('check');
        this.app.vibrate(30);
      }
    }

    // Check if user just hit 100%
    const { completed, total } = storage.getCompletionRate(this.selectedDate);
    if (completed === total && total > 0 && isNowComplete) {
      if (this.app) {
        this.app.triggerConfetti();
        this.app.showToast(`🔥 FLAWLESS VICTORY: ALL ${total} DISCIPLINES CONQUERED!`, 'success');
      }
    }

    this.render();
  }

  // --- GITHUB-STYLE 52-WEEK HEATMAP ---
  renderHeatmap() {
    if (!this.heatmapGridEl) return;

    const allHabits = storage.getAllHabits();
    const activeHabits = storage.getActiveHabits();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Build 52 weeks (364 days + today's partial week)
    const currentDayOfWeek = (today.getDay() + 6) % 7; // Monday=0, Sunday=6
    const totalDaysToDisplay = 52 * 7 + currentDayOfWeek + 1;

    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (totalDaysToDisplay - 1));

    // Clear grid
    this.heatmapGridEl.innerHTML = '';
    if (this.heatmapMonthsEl) this.heatmapMonthsEl.innerHTML = '';

    const columns = [];
    let currentColumn = [];
    let currentDate = new Date(startDate);
    const monthsTracker = [];

    let weekIndex = 0;
    while (currentDate <= today) {
      const dateStr = storage.formatDate(currentDate);
      const habitsForDay = allHabits[dateStr];
      let completedCount = 0;
      if (habitsForDay) {
        completedCount = activeHabits.filter((h) => habitsForDay[h.id]).length;
      }

      // Check month boundary
      if (currentDate.getDate() <= 7 && currentDate.getDay() === 1) {
        monthsTracker.push({
          weekIndex,
          monthName: currentDate.toLocaleString('default', { month: 'short' }),
        });
      }

      currentColumn.push({
        date: new Date(currentDate),
        dateStr,
        count: completedCount,
        totalPossible: activeHabits.length,
        habits: habitsForDay || {},
      });

      if (currentColumn.length === 7) {
        columns.push(currentColumn);
        currentColumn = [];
        weekIndex++;
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (currentColumn.length > 0) {
      columns.push(currentColumn);
    }

    // Render Months header
    if (this.heatmapMonthsEl) {
      let lastRenderedCol = -5;
      columns.forEach((col, idx) => {
        const firstDay = col[0].date;
        if (firstDay.getDate() <= 7 && idx - lastRenderedCol >= 3) {
          const monthLabel = document.createElement('span');
          monthLabel.className = 'heatmap-month-label';
          monthLabel.style.gridColumnStart = `${idx + 1}`;
          monthLabel.textContent = firstDay.toLocaleString('default', { month: 'short' });
          this.heatmapMonthsEl.appendChild(monthLabel);
          lastRenderedCol = idx;
        }
      });
    }

    // Render Grid Columns
    columns.forEach((col) => {
      const colDiv = document.createElement('div');
      colDiv.className = 'heatmap-col';

      col.forEach((dayData) => {
        const cell = document.createElement('div');
        const intensity = this.getIntensityLevel(dayData.count, dayData.totalPossible);
        cell.className = `heatmap-cell level-${intensity} ${dayData.dateStr === storage.formatDate() ? 'is-today' : ''}`;
        cell.dataset.date = dayData.dateStr;
        cell.dataset.count = dayData.count;
        cell.dataset.total = dayData.totalPossible;
        cell.dataset.habits = JSON.stringify(dayData.habits);
        colDiv.appendChild(cell);
      });

      this.heatmapGridEl.appendChild(colDiv);
    });

    // Auto-scroll to current week on load
    const scrollContainer = this.heatmapGridEl.closest('.heatmap-scroll-area');
    if (scrollContainer) {
      requestAnimationFrame(() => {
        scrollContainer.scrollLeft = scrollContainer.scrollWidth;
      });
    }
  }

  getIntensityLevel(count, total = 6) {
    if (count === 0 || total === 0) return 0;
    const ratio = count / total;
    if (ratio <= 0.4) return 1;
    if (ratio <= 0.8) return 2;
    return 3; // Perfect or near perfect
  }

  handleHeatmapHover(e) {
    const cell = e.target.closest('.heatmap-cell');
    if (!cell || !this.heatmapTooltip) {
      this.hideHeatmapTooltip();
      return;
    }

    const dateStr = cell.dataset.date;
    const count = Number(cell.dataset.count || 0);
    const total = Number(cell.dataset.total || 6);
    let habits = {};
    try {
      habits = JSON.parse(cell.dataset.habits || '{}');
    } catch {}

    const d = storage.parseDate(dateStr);
    const dateFormatted = d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const activeHabits = storage.getActiveHabits();
    let itemsHtml = activeHabits.map((h) => {
      const done = Boolean(habits[h.id]);
      return `
        <div class="tooltip-habit-item ${done ? 'done' : 'missed'}">
          <span class="tooltip-bullet">${done ? '✔' : '✖'}</span>
          <span>${h.label}</span>
        </div>
      `;
    }).join('');

    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

    this.heatmapTooltip.innerHTML = `
      <div class="tooltip-header">
        <span class="tooltip-date">${dateFormatted}</span>
        <span class="tooltip-badge level-${this.getIntensityLevel(count, total)}">${count}/${total} (${percentage}%)</span>
      </div>
      <div class="tooltip-body">
        ${itemsHtml}
      </div>
    `;

    this.heatmapTooltip.style.display = 'block';

    const rect = cell.getBoundingClientRect();
    const tooltipRect = this.heatmapTooltip.getBoundingClientRect();
    const parentBox = this.heatmapGridEl.closest('.Box') || document.body;
    const parentRect = parentBox.getBoundingClientRect();

    let left = rect.left - parentRect.left + rect.width / 2 - tooltipRect.width / 2;
    let top = rect.top - parentRect.top - tooltipRect.height - 10;

    // Prevent screen overflow
    if (left < 10) left = 10;
    if (left + tooltipRect.width > parentRect.width - 10) {
      left = parentRect.width - tooltipRect.width - 10;
    }
    if (top < 10) {
      top = rect.bottom - parentRect.top + 10;
    }

    this.heatmapTooltip.style.left = `${left}px`;
    this.heatmapTooltip.style.top = `${top}px`;
  }

  hideHeatmapTooltip() {
    if (this.heatmapTooltip) {
      this.heatmapTooltip.style.display = 'none';
    }
  }

  handleHeatmapClick(e) {
    const cell = e.target.closest('.heatmap-cell');
    if (!cell) return;
    const dateStr = cell.dataset.date;
    if (dateStr) {
      this.selectedDate = dateStr;
      this.render();
      if (this.app) {
        this.app.showToast(`Selected date: ${dateStr}`, 'info');
      }
    }
  }

  getHabitIcon(iconName) {
    switch (iconName) {
      case 'shield':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
      case 'dumbbell':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1a3 3 0 0 0-4.24 0l-.88.88a3 3 0 0 1-4.24 0l-4.25-4.25a3 3 0 0 1 0-4.24l.88-.88a3 3 0 0 0 0-4.24L7.4 6.4a3 3 0 0 0-4.24 0l-.88.88a3 3 0 0 0 0 4.24l4.24 4.25a3 3 0 0 1 0 4.24l-.88.88a3 3 0 0 0 0 4.24L7 21"/></svg>`;
      case 'activity':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;
      case 'target':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;
      case 'utensils':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2"/><path d="M15 11v11"/><path d="M5 2v10a3 3 0 0 0 3 3h1a3 3 0 0 0 3-3V2"/><path d="M9 15v7"/></svg>`;
      case 'book-open':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>`;
    }
  }
}
