/**
 * Mutthi Police — Nutrition & Calorie Tracking Controller ("Mess Hall Protocol")
 * Tracks Meal 1, Meal 2, Meal 3, and Snacks, classifies Clean vs. Contraband foods,
 * monitors daily macros (Protein, Carbs, Fiber), and regulates the 1,250 - 1,400 kcal deficit zone.
 */

import { storage, DEFAULT_FOOD_PRESETS } from './storage.js';

export class NutritionController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('view-nutrition');
    this.currentDate = storage.getTodayKey();
    this.targetMealForModal = 'meal1';

    this.initElements();
    this.bindEvents();
    this.initAddFoodModal();
    this.render();
  }

  initElements() {
    // Date Nav
    this.dateLabelEl = document.getElementById('nutrition-date-label');
    this.btnPrevDate = document.getElementById('btn-nutrition-prev-date');
    this.btnNextDate = document.getElementById('btn-nutrition-next-date');
    this.btnTodayDate = document.getElementById('btn-nutrition-today-date');

    // Calorie Gauge & Status
    this.statusPillEl = document.getElementById('nutrition-status-pill');
    this.statusDeltaEl = document.getElementById('nutrition-status-delta');
    this.gaugeFillEl = document.getElementById('nutrition-gauge-fill');
    this.gaugeCurrentValEl = document.getElementById('nutrition-gauge-current');
    this.gaugeTargetRangeEl = document.getElementById('nutrition-gauge-target-range');

    // 4 Macro Metric Displays
    this.macroCalEl = document.getElementById('macro-val-calories');
    this.macroCalSubEl = document.getElementById('macro-sub-calories');

    this.macroProteinEl = document.getElementById('macro-val-protein');
    this.macroProteinSubEl = document.getElementById('macro-sub-protein');

    this.macroCarbsEl = document.getElementById('macro-val-carbs');
    this.macroCarbsSubEl = document.getElementById('macro-sub-carbs');

    this.macroFiberEl = document.getElementById('macro-val-fiber');
    this.macroFiberSubEl = document.getElementById('macro-sub-fiber');

    // Clean vs Junk Ratio
    this.qualityRatioEl = document.getElementById('nutrition-quality-ratio');
    this.qualityBarCleanEl = document.getElementById('nutrition-quality-bar-clean');
    this.qualityBarJunkEl = document.getElementById('nutrition-quality-bar-junk');
    this.qualityVerdictEl = document.getElementById('nutrition-police-verdict');

    // Quick Staples List
    this.presetsListEl = document.getElementById('nutrition-presets-strip');

    // Meal List Containers & Subtotals
    this.mealContainers = {
      meal1: document.getElementById('meal1-items-list'),
      meal2: document.getElementById('meal2-items-list'),
      meal3: document.getElementById('meal3-items-list'),
      snacks: document.getElementById('snacks-items-list'),
    };

    this.mealSubtotalEls = {
      meal1: document.getElementById('meal1-subtotal-badge'),
      meal2: document.getElementById('meal2-subtotal-badge'),
      meal3: document.getElementById('meal3-subtotal-badge'),
      snacks: document.getElementById('snacks-subtotal-badge'),
    };

    // Food Vlog / Diary
    this.vlogTextarea = document.getElementById('nutrition-vlog-input');
    this.vlogHungerSelect = document.getElementById('nutrition-hunger-select');
    this.btnSaveVlog = document.getElementById('btn-save-nutrition-vlog');
  }

  bindEvents() {
    // Date Navigation
    if (this.btnPrevDate) {
      this.btnPrevDate.addEventListener('click', () => {
        const d = storage.parseDate(this.currentDate);
        d.setDate(d.getDate() - 1);
        this.currentDate = storage.formatDate(d);
        this.render();
      });
    }

    if (this.btnNextDate) {
      this.btnNextDate.addEventListener('click', () => {
        const d = storage.parseDate(this.currentDate);
        d.setDate(d.getDate() + 1);
        this.currentDate = storage.formatDate(d);
        this.render();
      });
    }

    if (this.btnTodayDate) {
      this.btnTodayDate.addEventListener('click', () => {
        this.currentDate = storage.getTodayKey();
        this.render();
      });
    }

    // Trigger log food buttons across meals
    document.querySelectorAll('[data-log-meal]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const mealKey = e.currentTarget.dataset.logMeal;
        this.openAddFoodModal(mealKey);
      });
    });

    // Save Food Vlog / Diary
    if (this.btnSaveVlog) {
      this.btnSaveVlog.addEventListener('click', () => {
        const text = this.vlogTextarea ? this.vlogTextarea.value : '';
        const hunger = this.vlogHungerSelect ? this.vlogHungerSelect.value : 3;
        storage.saveFoodVlogNote(this.currentDate, text, hunger);
        this.app.playAudio('check');
        this.app.showToast('Food vlog note saved.', 'success');
      });
    }

    // Subscribe to reactive storage changes
    storage.subscribe((event) => {
      if (
        event === 'nutrition_updated' ||
        event === 'nutrition_targets_updated' ||
        event === 'sample_seeded' ||
        event === 'backup_restored' ||
        event === 'data_cleared'
      ) {
        this.render();
      }
    });
  }

  // --- ADD FOOD MODAL ---
  initAddFoodModal() {
    this.modal = document.getElementById('modal-add-food');
    this.form = document.getElementById('form-add-food');
    this.btnCloseModal = document.getElementById('btn-close-add-food');
    this.btnCancelModal = document.getElementById('btn-cancel-add-food');

    this.inputMealSelect = document.getElementById('input-food-meal');
    this.inputName = document.getElementById('input-food-name');
    this.inputCalories = document.getElementById('input-food-calories');
    this.inputProtein = document.getElementById('input-food-protein');
    this.inputCarbs = document.getElementById('input-food-carbs');
    this.inputFiber = document.getElementById('input-food-fiber');
    this.inputNote = document.getElementById('input-food-note');

    if (this.btnCloseModal) {
      this.btnCloseModal.addEventListener('click', () => this.modal?.close());
    }
    if (this.btnCancelModal) {
      this.btnCancelModal.addEventListener('click', () => this.modal?.close());
    }

    if (this.form) {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const mealType = this.inputMealSelect ? this.inputMealSelect.value : 'meal1';
        const name = (this.inputName ? this.inputName.value : '').trim();
        const calories = parseInt(this.inputCalories ? this.inputCalories.value : '0', 10) || 0;
        const protein = parseFloat(this.inputProtein ? this.inputProtein.value : '0') || 0;
        const carbs = parseFloat(this.inputCarbs ? this.inputCarbs.value : '0') || 0;
        const fiber = parseFloat(this.inputFiber ? this.inputFiber.value : '0') || 0;
        const note = (this.inputNote ? this.inputNote.value : '').trim();

        const classificationEl = document.querySelector('input[name="food-classification"]:checked');
        const classification = classificationEl ? classificationEl.value : 'clean';

        if (!name) {
          this.app.showToast('Please enter a food item name.', 'error');
          return;
        }

        storage.addFoodItem(this.currentDate, mealType, {
          name,
          calories,
          protein,
          carbs,
          fiber,
          classification,
          note,
        });

        this.modal.close();
        this.app.playAudio('check');
        this.app.vibrate(30);
        this.app.showToast(`Logged "${name}" (${calories} kcal)`, 'success');
      });
    }
  }

  openAddFoodModal(mealType = 'meal1', presetData = null) {
    if (!this.modal) return;
    this.targetMealForModal = mealType;

    if (this.inputMealSelect) this.inputMealSelect.value = mealType;

    if (presetData) {
      if (this.inputName) this.inputName.value = presetData.name || '';
      if (this.inputCalories) this.inputCalories.value = presetData.calories ?? '';
      if (this.inputProtein) this.inputProtein.value = presetData.protein ?? '';
      if (this.inputCarbs) this.inputCarbs.value = presetData.carbs ?? '';
      if (this.inputFiber) this.inputFiber.value = presetData.fiber ?? '';
      if (this.inputNote) this.inputNote.value = '';
      const radio = document.querySelector(
        `input[name="food-classification"][value="${presetData.classification || 'clean'}"]`
      );
      if (radio) radio.checked = true;
    } else {
      if (this.inputName) this.inputName.value = '';
      if (this.inputCalories) this.inputCalories.value = '';
      if (this.inputProtein) this.inputProtein.value = '';
      if (this.inputCarbs) this.inputCarbs.value = '';
      if (this.inputFiber) this.inputFiber.value = '';
      if (this.inputNote) this.inputNote.value = '';
      const radio = document.querySelector('input[name="food-classification"][value="clean"]');
      if (radio) radio.checked = true;
    }

    this.modal.showModal();
    setTimeout(() => {
      if (this.inputName && !presetData) this.inputName.focus();
    }, 50);
  }

  // --- RENDER MAIN VIEW ---
  render() {
    const totals = storage.getDailyNutritionTotals(this.currentDate);
    const dayLog = storage.getNutritionLog(this.currentDate);
    const targets = totals.targets;

    // 1. Date Label & Controls
    if (this.dateLabelEl) {
      const isToday = this.currentDate === storage.getTodayKey();
      const parsedDate = storage.parseDate(this.currentDate);
      const displayStr = parsedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      this.dateLabelEl.innerHTML = `${displayStr} ${
        isToday ? '<span class="nutrition-today-tag">TODAY</span>' : ''
      }`;
    }

    // 2. Target Zone Gauge (1250 - 1400 kcal)
    const currentCal = totals.totalCalories;
    const minCal = targets.minCalories; // 1250
    const maxCal = targets.maxCalories; // 1400

    if (this.gaugeCurrentValEl) {
      this.gaugeCurrentValEl.textContent = `${currentCal} kcal`;
    }

    if (this.gaugeTargetRangeEl) {
      this.gaugeTargetRangeEl.textContent = `${minCal} – ${maxCal} kcal target`;
    }

    // Status Pill & Delta
    if (this.statusPillEl) {
      this.statusPillEl.className = 'nutrition-status-badge';
      if (totals.status === 'target') {
        this.statusPillEl.classList.add('status-target-hit');
        this.statusPillEl.innerHTML = `<span>🎯 DEFICIT ZONE LOCKED IN</span>`;
      } else if (totals.status === 'under') {
        this.statusPillEl.classList.add('status-under');
        this.statusPillEl.innerHTML = `<span>⚡ DEFICIT FLOOR IN PROGRESS</span>`;
      } else {
        this.statusPillEl.classList.add('status-over');
        this.statusPillEl.innerHTML = `<span>⚠️ EXCEEDED CEILING</span>`;
      }
    }

    if (this.statusDeltaEl) {
      if (totals.status === 'under') {
        this.statusDeltaEl.textContent = `${minCal - currentCal} kcal remaining to reach floor`;
      } else if (totals.status === 'target') {
        this.statusDeltaEl.textContent = `${maxCal - currentCal} kcal headroom before 1400 limit`;
      } else {
        this.statusDeltaEl.textContent = `Over limit by +${currentCal - maxCal} kcal`;
      }
    }

    // Gauge Progress Fill (0 to maxCal + buffer)
    if (this.gaugeFillEl) {
      const gaugeCeiling = maxCal * 1.25; // 1750 kcal max scale
      const pct = Math.min(100, Math.max(0, (currentCal / gaugeCeiling) * 100));
      this.gaugeFillEl.style.width = `${pct}%`;

      if (totals.status === 'target') {
        this.gaugeFillEl.style.backgroundColor = 'var(--color-success-fg, #39d353)';
        this.gaugeFillEl.style.boxShadow = '0 0 16px rgba(57, 211, 83, 0.55)';
      } else if (totals.status === 'over') {
        this.gaugeFillEl.style.backgroundColor = 'var(--color-danger-fg, #f85149)';
        this.gaugeFillEl.style.boxShadow = '0 0 16px rgba(248, 81, 73, 0.55)';
      } else {
        this.gaugeFillEl.style.backgroundColor = 'var(--color-accent-fg, #58a6ff)';
        this.gaugeFillEl.style.boxShadow = 'none';
      }
    }

    // 3. 4 Macro Stat Cards
    if (this.macroCalEl) this.macroCalEl.textContent = `${currentCal}`;
    if (this.macroCalSubEl) {
      this.macroCalSubEl.textContent = `Goal: ${minCal}-${maxCal} kcal`;
    }

    if (this.macroProteinEl) this.macroProteinEl.textContent = `${totals.totalProtein}g`;
    if (this.macroProteinSubEl) {
      const pGoal = targets.targetProtein || 120;
      const pPct = Math.round((totals.totalProtein / pGoal) * 100);
      this.macroProteinSubEl.textContent = `${pPct}% of ${pGoal}g target`;
    }

    if (this.macroCarbsEl) this.macroCarbsEl.textContent = `${totals.totalCarbs}g`;
    if (this.macroCarbsSubEl) {
      this.macroCarbsSubEl.textContent = `Refuel energy`;
    }

    if (this.macroFiberEl) this.macroFiberEl.textContent = `${totals.totalFiber}g`;
    if (this.macroFiberSubEl) {
      const fGoal = targets.targetFiber || 30;
      this.macroFiberSubEl.textContent = `${totals.totalFiber >= fGoal ? '✅ Goal met' : `${fGoal}g daily goal`}`;
    }

    // 4. Quality Score & Police Verdict
    if (this.qualityRatioEl) {
      this.qualityRatioEl.textContent = `${totals.cleanRatio}% Clean`;
    }
    if (this.qualityBarCleanEl) {
      this.qualityBarCleanEl.style.width = `${totals.cleanRatio}%`;
    }
    if (this.qualityBarJunkEl) {
      this.qualityBarJunkEl.style.width = `${100 - totals.cleanRatio}%`;
    }
    if (this.qualityVerdictEl) {
      if (totals.junkCount === 0) {
        this.qualityVerdictEl.innerHTML = `<span class="police-badge-clean">🛡️ POLICE APPROVED: 100% UNPROCESSED FUEL</span>`;
      } else if (totals.cleanRatio >= 80) {
        this.qualityVerdictEl.innerHTML = `<span class="police-badge-acceptable">⚡ ACCEPTABLE DISCIPLINE: ${totals.junkCount} Contraband item(s)</span>`;
      } else {
        this.qualityVerdictEl.innerHTML = `<span class="police-badge-contraband">🚨 CONTRABAND ALERT: ${totals.junkCount} Junk food items detected!</span>`;
      }
    }

    // 5. Render Quick Staples Presets Strip
    this.renderPresetsStrip();

    // 6. Render 4 Meal Sections
    this.renderMealSection('meal1', dayLog.meals.meal1, totals.mealSubtotals.meal1);
    this.renderMealSection('meal2', dayLog.meals.meal2, totals.mealSubtotals.meal2);
    this.renderMealSection('meal3', dayLog.meals.meal3, totals.mealSubtotals.meal3);
    this.renderMealSection('snacks', dayLog.meals.snacks, totals.mealSubtotals.snacks);

    // 7. Food Vlog Note
    if (this.vlogTextarea) {
      this.vlogTextarea.value = dayLog.vlogNote || '';
    }
    if (this.vlogHungerSelect) {
      this.vlogHungerSelect.value = dayLog.hungerRating || 3;
    }
  }

  renderPresetsStrip() {
    if (!this.presetsListEl) return;
    const presets = storage.getFoodPresets();

    this.presetsListEl.innerHTML = presets
      .map(
        (p) => `
        <button type="button" class="preset-staple-btn" data-preset-id="${p.id}" title="${p.name} — ${p.calories} kcal, ${p.protein}P, ${p.carbs}C, ${p.fiber}F">
          <span class="preset-icon">${p.icon || '🍽️'}</span>
          <span class="preset-name">${this.escapeHtml(p.name)}</span>
          <span class="preset-kcal">${p.calories}k</span>
        </button>
      `
      )
      .join('');

    // Attach click listeners to 1-click add presets
    this.presetsListEl.querySelectorAll('[data-preset-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.presetId;
        const preset = presets.find((item) => item.id === id);
        if (preset) {
          storage.addFoodItem(this.currentDate, preset.mealType || 'meal1', preset);
          this.app.playAudio('check');
          this.app.vibrate(30);
          this.app.showToast(`Logged staple: "${preset.name}"`, 'success');
        }
      });
    });
  }

  renderMealSection(mealKey, items, subtotal) {
    const listEl = this.mealContainers[mealKey];
    const subtotalEl = this.mealSubtotalEls[mealKey];

    if (subtotalEl) {
      subtotalEl.innerHTML = `
        <span class="subtotal-cal">${subtotal.calories} kcal</span>
        <span class="subtotal-macros">• ${subtotal.protein}g P • ${subtotal.carbs}g C • ${subtotal.fiber}g F</span>
      `;
    }

    if (!listEl) return;

    if (!items || items.length === 0) {
      listEl.innerHTML = `
        <div class="meal-empty-state">
          <span>No items logged yet for this meal.</span>
        </div>
      `;
      return;
    }

    listEl.innerHTML = items
      .map(
        (item) => `
        <div class="food-item-row ${item.classification === 'junk' ? 'item-junk' : 'item-clean'}">
          <div class="food-item-left">
            <span class="food-quality-tag ${item.classification === 'junk' ? 'tag-junk' : 'tag-clean'}">
              ${item.classification === 'junk' ? '🚨 CONTRABAND' : '✅ CLEAN'}
            </span>
            <div class="food-name-group">
              <span class="food-item-name">${this.escapeHtml(item.name)}</span>
              ${item.note ? `<span class="food-item-note">${this.escapeHtml(item.note)}</span>` : ''}
            </div>
          </div>

          <div class="food-item-right">
            <div class="food-macro-pills">
              <span class="macro-pill cal">${item.calories} kcal</span>
              <span class="macro-pill p">${item.protein}P</span>
              <span class="macro-pill c">${item.carbs}C</span>
              <span class="macro-pill f">${item.fiber}F</span>
            </div>

            <button type="button" class="btn-delete-food" data-delete-meal="${mealKey}" data-delete-id="${item.id}" title="Remove item" aria-label="Delete food item">
              &times;
            </button>
          </div>
        </div>
      `
      )
      .join('');

    // Wire delete buttons
    listEl.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const meal = e.currentTarget.dataset.deleteMeal;
        const id = e.currentTarget.dataset.deleteId;
        storage.deleteFoodItem(this.currentDate, meal, id);
        this.app.playAudio('reset');
        this.app.showToast('Item deleted from ledger.', 'info');
      });
    });
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
