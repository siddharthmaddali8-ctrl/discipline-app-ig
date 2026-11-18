/**
 * ApexTracker - Daily Notewall & Performance Scores Module (Page 3)
 * Features:
 * - Markdown Journal Editor with Live Preview toggle & Quick Tags
 * - 3 Key Performance Sliders (1–10 Ratings): Happiness, Productiveness, Gym Efficiency
 * - Dynamic color-grading & qualitative mood badges
 * - Chronological Past Entries Log with Search & Filter
 */

import { storage } from './storage.js';

export class NotewallController {
  constructor(app) {
    this.app = app;
    this.selectedDate = storage.formatDate();
    this.currentMode = 'edit'; // 'edit' or 'preview'
    this.scores = {
      happiness: 7,
      productiveness: 7,
      gymEfficiency: 7,
    };

    this.initElements();
    this.bindEvents();
    this.loadEntry(this.selectedDate);
    this.renderHistory();
  }

  initElements() {
    this.journalDateInput = document.getElementById('journal-entry-date');
    this.journalTextarea = document.getElementById('journal-content-input');
    this.markdownPreviewEl = document.getElementById('journal-markdown-preview');
    this.tabEditBtn = document.getElementById('tab-journal-edit');
    this.tabPreviewBtn = document.getElementById('tab-journal-preview');
    this.saveEntryBtn = document.getElementById('btn-save-journal-entry');
    this.tagChips = document.querySelectorAll('.journal-tag-chip');

    // Sliders & score displays
    this.sliderHappiness = document.getElementById('slider-happiness');
    this.sliderProductiveness = document.getElementById('slider-productiveness');
    this.sliderGym = document.getElementById('slider-gym');

    this.valHappiness = document.getElementById('val-happiness');
    this.valProductiveness = document.getElementById('val-productiveness');
    this.valGym = document.getElementById('val-gym');

    this.badgeHappiness = document.getElementById('badge-happiness');
    this.badgeProductiveness = document.getElementById('badge-productiveness');
    this.badgeGym = document.getElementById('badge-gym');

    // History & Search
    this.historyListContainer = document.getElementById('journal-history-list');
    this.historySearchInput = document.getElementById('journal-history-search');

    if (this.journalDateInput) {
      this.journalDateInput.value = this.selectedDate;
    }
  }

  bindEvents() {
    // Date selection
    if (this.journalDateInput) {
      this.journalDateInput.addEventListener('change', (e) => {
        this.selectedDate = e.target.value;
        this.loadEntry(this.selectedDate);
      });
    }

    // Tab switching (Edit vs Preview)
    if (this.tabEditBtn && this.tabPreviewBtn) {
      this.tabEditBtn.addEventListener('click', () => this.switchTab('edit'));
      this.tabPreviewBtn.addEventListener('click', () => this.switchTab('preview'));
    }

    // Quick tag chips
    this.tagChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const tag = chip.dataset.tag;
        this.insertTextAtCursor(`\n${tag} `);
      });
    });

    // Slider inputs with real-time feedback
    const bindSlider = (slider, valEl, badgeEl, key, descriptorFn) => {
      if (!slider) return;
      slider.addEventListener('input', (e) => {
        const value = Number(e.target.value);
        this.scores[key] = value;
        this.updateScoreDisplay(value, valEl, badgeEl, descriptorFn);
      });
    };

    bindSlider(this.sliderHappiness, this.valHappiness, this.badgeHappiness, 'happiness', this.getHappinessDescriptor);
    bindSlider(
      this.sliderProductiveness,
      this.valProductiveness,
      this.badgeProductiveness,
      'productiveness',
      this.getProductivenessDescriptor
    );
    bindSlider(this.sliderGym, this.valGym, this.badgeGym, 'gymEfficiency', this.getGymDescriptor);

    // Save Entry button
    if (this.saveEntryBtn) {
      this.saveEntryBtn.addEventListener('click', () => this.handleSaveEntry());
    }

    // Search filter
    if (this.historySearchInput) {
      this.historySearchInput.addEventListener('input', () => this.renderHistory());
    }

    // Storage listener
    storage.subscribe((event) => {
      if (
        event === 'journal_saved' ||
        event === 'journal_deleted' ||
        event === 'sample_seeded' ||
        event === 'backup_restored' ||
        event === 'data_cleared'
      ) {
        this.loadEntry(this.selectedDate);
        this.renderHistory();
      }
    });
  }

  loadEntry(dateStr) {
    const entry = storage.getJournalEntry(dateStr);
    if (this.journalTextarea) {
      this.journalTextarea.value = entry.text || '';
    }

    this.scores = {
      happiness: Number(entry.scores?.happiness ?? 7),
      productiveness: Number(entry.scores?.productiveness ?? 7),
      gymEfficiency: Number(entry.scores?.gymEfficiency ?? 7),
    };

    if (this.sliderHappiness) this.sliderHappiness.value = this.scores.happiness;
    if (this.sliderProductiveness) this.sliderProductiveness.value = this.scores.productiveness;
    if (this.sliderGym) this.sliderGym.value = this.scores.gymEfficiency;

    this.updateScoreDisplay(this.scores.happiness, this.valHappiness, this.badgeHappiness, this.getHappinessDescriptor);
    this.updateScoreDisplay(
      this.scores.productiveness,
      this.valProductiveness,
      this.badgeProductiveness,
      this.getProductivenessDescriptor
    );
    this.updateScoreDisplay(this.scores.gymEfficiency, this.valGym, this.badgeGym, this.getGymDescriptor);

    if (this.currentMode === 'preview') {
      this.renderMarkdownPreview();
    }
  }

  switchTab(mode) {
    this.currentMode = mode;
    if (mode === 'edit') {
      this.tabEditBtn.classList.add('active');
      this.tabPreviewBtn.classList.remove('active');
      this.journalTextarea.style.display = 'block';
      this.markdownPreviewEl.style.display = 'none';
      this.journalTextarea.focus();
    } else {
      this.tabEditBtn.classList.remove('active');
      this.tabPreviewBtn.classList.add('active');
      this.journalTextarea.style.display = 'none';
      this.markdownPreviewEl.style.display = 'block';
      this.renderMarkdownPreview();
    }
  }

  insertTextAtCursor(textToInsert) {
    if (!this.journalTextarea) return;
    const startPos = this.journalTextarea.selectionStart;
    const endPos = this.journalTextarea.selectionEnd;
    const currentVal = this.journalTextarea.value;

    this.journalTextarea.value =
      currentVal.substring(0, startPos) + textToInsert + currentVal.substring(endPos, currentVal.length);

    this.journalTextarea.focus();
    this.journalTextarea.selectionStart = startPos + textToInsert.length;
    this.journalTextarea.selectionEnd = startPos + textToInsert.length;
  }

  renderMarkdownPreview() {
    if (!this.markdownPreviewEl || !this.journalTextarea) return;
    const raw = this.journalTextarea.value.trim();
    if (!raw) {
      this.markdownPreviewEl.innerHTML = `<p class="text-slate italic">Nothing written yet. Switch to Edit to write your daily reflection.</p>`;
      return;
    }
    this.markdownPreviewEl.innerHTML = this.parseMarkdown(raw);
  }

  // Lightweight custom markdown parser
  parseMarkdown(markdown) {
    let html = markdown
      // Escape basic HTML to prevent injection
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

      // Headings
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')

      // Blockquotes
      .replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>')

      // Code blocks
      .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')

      // Bold & Italic
      .replace(/\*\*([^*]+)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/gim, '<em>$1</em>')
      .replace(/~~([^~]+)~~/gim, '<del>$1</del>')

      // Task checkboxes
      .replace(/^- \[x\] (.*$)/gim, '<div class="md-task done"><span class="md-check">✔</span> $1</div>')
      .replace(/^- \[ \] (.*$)/gim, '<div class="md-task"><span class="md-box">☐</span> $1</div>')

      // Unordered lists
      .replace(/^\- (.*$)/gim, '<li>$1</li>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>')

      // Paragraphs & Line breaks
      .replace(/\n\n+/g, '</p><p>')
      .replace(/\n/g, '<br/>');

    return `<div class="markdown-body"><p>${html}</p></div>`;
  }

  updateScoreDisplay(score, valEl, badgeEl, descriptorFn) {
    if (valEl) valEl.textContent = `${score}/10`;
    if (badgeEl && descriptorFn) {
      const { text, color } = descriptorFn(score);
      badgeEl.textContent = text.toUpperCase();
      badgeEl.style.color = color;
      badgeEl.style.borderColor = `${color}44`;
      badgeEl.style.backgroundColor = `${color}18`;
    }
  }

  getHappinessDescriptor(score) {
    if (score <= 3) return { text: 'Low Energy / Struggling', color: '#EF4444' };
    if (score <= 5) return { text: 'Neutral / Steady', color: '#F59E0B' };
    if (score <= 7) return { text: 'Content / Positive', color: '#06B6D4' };
    if (score <= 9) return { text: 'High Euphoria / Thriving', color: '#10B981' };
    return { text: 'Peak Bliss / Transcendent', color: '#22C55E' };
  }

  getProductivenessDescriptor(score) {
    if (score <= 3) return { text: 'Distracted / Sluggish', color: '#EF4444' };
    if (score <= 5) return { text: 'Moderate Output', color: '#F59E0B' };
    if (score <= 7) return { text: 'Effective / Focused', color: '#06B6D4' };
    if (score <= 9) return { text: 'Hyper-Focus / Apex Output', color: '#10B981' };
    return { text: 'Machine Level / Relentless', color: '#22C55E' };
  }

  getGymDescriptor(score) {
    if (score <= 3) return { text: 'Poor Intensity / Skipped', color: '#EF4444' };
    if (score <= 5) return { text: 'Maintenance Sets', color: '#F59E0B' };
    if (score <= 7) return { text: 'Solid Hypertrophy', color: '#06B6D4' };
    if (score <= 9) return { text: 'Primal Intensity / High RPE', color: '#10B981' };
    return { text: 'God Mode / New PR Territory', color: '#22C55E' };
  }

  handleSaveEntry() {
    const text = this.journalTextarea ? this.journalTextarea.value.trim() : '';

    storage.saveJournalEntry(this.selectedDate, {
      text,
      scores: this.scores,
    });

    if (this.app) {
      this.app.playSound('success');
      this.app.showToast(`⚡ JOURNAL & SCORES SAVED FOR ${this.selectedDate}!`, 'success');
    }

    this.renderHistory();
  }

  renderHistory() {
    if (!this.historyListContainer) return;
    const all = storage.getAllJournalEntries();
    const query = this.historySearchInput ? this.historySearchInput.value.toLowerCase().trim() : '';

    // Sort entries descending by date
    const sortedDates = Object.keys(all).sort((a, b) => (a < b ? 1 : -1));

    const filteredDates = sortedDates.filter((dateStr) => {
      if (!query) return true;
      const entry = all[dateStr];
      const matchesDate = dateStr.toLowerCase().includes(query);
      const matchesText = (entry.text || '').toLowerCase().includes(query);
      return matchesDate || matchesText;
    });

    if (filteredDates.length === 0) {
      this.historyListContainer.innerHTML = `
        <div class="empty-state">
          <p>No journal entries found ${query ? `matching "${query}"` : 'yet'}.</p>
          <span class="empty-hint">Write your first daily log or generate sample history in settings!</span>
        </div>
      `;
      return;
    }

    this.historyListContainer.innerHTML = filteredDates
      .map((dateStr) => {
        const entry = all[dateStr];
        const d = storage.parseDate(dateStr);
        const formattedDate = d.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const isCurrent = dateStr === this.selectedDate;

        // Completion snapshot from habits
        const { completed, total } = storage.getCompletionRate(dateStr);

        return `
        <div class="journal-history-card ${isCurrent ? 'active-entry' : ''}" data-date="${dateStr}">
          <div class="journal-history-header">
            <div>
              <span class="history-date-title">${formattedDate}</span>
              <span class="history-habit-snapshot">${completed}/${total} Habits Executed</span>
            </div>
            <div class="history-scores-pills">
              <span class="score-pill score-happy" title="Happiness">😊 ${entry.scores?.happiness || 7}/10</span>
              <span class="score-pill score-prod" title="Productiveness">⚡ ${entry.scores?.productiveness || 7}/10</span>
              <span class="score-pill score-gym" title="Gym Efficiency">🏋️ ${entry.scores?.gymEfficiency || 7}/10</span>
            </div>
          </div>

          <div class="journal-history-preview">
            ${this.parseMarkdown(entry.text || '*No written notes recorded.*')}
          </div>

          <div class="journal-history-actions">
            <button type="button" class="btn btn-sm btn-load-entry" data-date="${dateStr}">
              Open in Editor
            </button>
            <button type="button" class="btn btn-sm btn-delete-entry" data-date="${dateStr}" title="Delete entry" style="color: var(--color-danger-fg);">
              Delete
            </button>
          </div>
        </div>
      `;
      })
      .join('');

    // Attach listeners
    this.historyListContainer.querySelectorAll('.btn-load-entry').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const date = e.currentTarget.dataset.date;
        this.selectedDate = date;
        if (this.journalDateInput) this.journalDateInput.value = date;
        this.loadEntry(date);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    this.historyListContainer.querySelectorAll('.btn-delete-entry').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const date = e.currentTarget.dataset.date;
        if (confirm(`Delete journal entry for ${date}?`)) {
          storage.deleteJournalEntry(date);
          if (date === this.selectedDate) {
            this.loadEntry(date);
          }
        }
      });
    });
  }
}
