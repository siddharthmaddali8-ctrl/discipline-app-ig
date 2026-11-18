/**
 * Mutthi Police — Analytics & Consistency Engine
 * Generates pure Canvas 2D weekly & monthly discipline charts,
 * habit performance breakdowns, and consistency metrics without external libraries.
 */

import { storage } from './storage.js';

export class AnalyticsController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('view-analytics');
    this.currentRange = 'weekly'; // 'weekly' | 'monthly'
    this.hoveredBarIndex = -1;

    this.initElements();
    this.bindEvents();
    this.render();
  }

  initElements() {
    this.summaryRateEl = document.getElementById('analytics-stat-rate');
    this.summaryStreakEl = document.getElementById('analytics-stat-streak');
    this.summaryTotalEl = document.getElementById('analytics-stat-total');
    this.summaryTopEl = document.getElementById('analytics-stat-top');
    this.summaryLowestEl = document.getElementById('analytics-stat-lowest');

    this.rangeWeeklyBtn = document.getElementById('btn-analytics-weekly');
    this.rangeMonthlyBtn = document.getElementById('btn-analytics-monthly');

    this.chartCanvas = document.getElementById('analytics-primary-canvas');
    this.chartTooltip = document.getElementById('analytics-chart-tooltip');
    this.chartTitleEl = document.getElementById('analytics-chart-title');
    this.chartSubEl = document.getElementById('analytics-chart-sub');

    this.breakdownListEl = document.getElementById('analytics-breakdown-list');
    this.weeklyMatrixEl = document.getElementById('analytics-weekly-matrix');
  }

  bindEvents() {
    if (this.rangeWeeklyBtn) {
      this.rangeWeeklyBtn.addEventListener('click', () => {
        this.setRange('weekly');
      });
    }

    if (this.rangeMonthlyBtn) {
      this.rangeMonthlyBtn.addEventListener('click', () => {
        this.setRange('monthly');
      });
    }

    // Canvas interactivity
    if (this.chartCanvas) {
      this.chartCanvas.addEventListener('mousemove', (e) => this.handleChartMouseMove(e));
      this.chartCanvas.addEventListener('mouseleave', () => this.handleChartMouseLeave());
    }

    // Resize handler for responsive canvas
    window.addEventListener('resize', () => {
      if (this.container && this.container.classList.contains('active')) {
        this.renderPrimaryChart();
      }
    });

    // Subscribe to storage updates
    storage.subscribe((event) => {
      if (
        event === 'habits_updated' ||
        event === 'custom_habits_updated' ||
        event === 'streak_updated' ||
        event === 'streak_reset' ||
        event === 'sample_seeded' ||
        event === 'backup_restored' ||
        event === 'data_cleared'
      ) {
        if (this.container && this.container.classList.contains('active')) {
          this.render();
        }
      }
    });
  }

  setRange(range) {
    if (this.currentRange === range) return;
    this.currentRange = range;
    this.hoveredBarIndex = -1;

    if (this.rangeWeeklyBtn) this.rangeWeeklyBtn.classList.toggle('active', range === 'weekly');
    if (this.rangeMonthlyBtn) this.rangeMonthlyBtn.classList.toggle('active', range === 'monthly');

    this.render();
  }

  render() {
    this.renderSummaryCards();
    this.renderPrimaryChart();
    this.renderHabitBreakdown();
    this.renderWeeklyMatrix();
  }

  // --- STAT SUMMARY CARDS ---
  renderSummaryCards() {
    const summary = storage.getAnalyticsSummary();

    if (this.summaryRateEl) {
      this.summaryRateEl.textContent = `${summary.last30DaysRate}%`;
    }

    if (this.summaryStreakEl) {
      this.summaryStreakEl.textContent = `${summary.currentStreak}d`;
    }

    if (this.summaryTotalEl) {
      this.summaryTotalEl.textContent = `${summary.completionsLast30Days}`;
    }

    if (this.summaryTopEl) {
      if (summary.topHabit) {
        this.summaryTopEl.textContent = `${summary.topHabit.label} (${summary.topHabit.pct}%)`;
      } else {
        this.summaryTopEl.textContent = 'None yet';
      }
    }

    if (this.summaryLowestEl) {
      if (summary.lowestHabit) {
        this.summaryLowestEl.textContent = `${summary.lowestHabit.label} (${summary.lowestHabit.pct}%)`;
      } else {
        this.summaryLowestEl.textContent = 'None yet';
      }
    }
  }

  // --- HTML5 CANVAS 2D PRIMARY CHART ---
  renderPrimaryChart() {
    if (!this.chartCanvas) return;
    const ctx = this.chartCanvas.getContext('2d');
    if (!ctx) return;

    // Handle high-DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = this.chartCanvas.getBoundingClientRect();
    const width = Math.max(300, rect.width || 600);
    const height = 240;

    this.chartCanvas.width = width * dpr;
    this.chartCanvas.height = height * dpr;
    ctx.resetTransform();
    ctx.scale(dpr, dpr);

    // Padding
    const pad = { top: 30, right: 20, bottom: 45, left: 45 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw horizontal grid lines (0%, 25%, 50%, 75%, 100%)
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#21262d';
    ctx.fillStyle = '#848d97';
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yTicks = [0, 25, 50, 75, 100];
    yTicks.forEach((pct) => {
      const y = pad.top + chartH - (pct / 100) * chartH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + chartW, y);
      ctx.stroke();
      ctx.fillText(`${pct}%`, pad.left - 8, y);
    });

    // 80% Benchmark Line (GitHub Green dashed line)
    const benchmarkY = pad.top + chartH - (80 / 100) * chartH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(57, 211, 83, 0.4)';
    ctx.beginPath();
    ctx.moveTo(pad.left, benchmarkY);
    ctx.lineTo(pad.left + chartW, benchmarkY);
    ctx.stroke();
    ctx.restore();

    // Text label for 80% benchmark
    ctx.save();
    ctx.fillStyle = '#39d353';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('80% TARGET', pad.left + chartW, benchmarkY - 8);
    ctx.restore();

    if (this.currentRange === 'weekly') {
      this.drawWeeklyBarChart(ctx, pad, chartW, chartH);
    } else {
      this.drawMonthlyTrendChart(ctx, pad, chartW, chartH);
    }
  }

  drawWeeklyBarChart(ctx, pad, chartW, chartH) {
    if (this.chartTitleEl) this.chartTitleEl.textContent = 'Weekly Discipline Completion Rates (8-Week Trajectory)';
    if (this.chartSubEl) this.chartSubEl.textContent = 'Average daily habit completion percentage per 7-day training cycle.';

    const weeks = storage.getWeeklyAnalytics(8);
    this.activeChartData = weeks;
    const n = weeks.length;
    if (n === 0) return;

    const barSlot = chartW / n;
    const barWidth = Math.min(38, barSlot * 0.58);

    this.chartBarCoords = [];

    weeks.forEach((w, i) => {
      const x = pad.left + i * barSlot + (barSlot - barWidth) / 2;
      const pct = Math.max(2, Math.min(100, w.completionPct));
      const barH = (pct / 100) * chartH;
      const y = pad.top + chartH - barH;

      this.chartBarCoords.push({
        x,
        y,
        w: barWidth,
        h: barH,
        data: w,
      });

      const isHovered = this.hoveredBarIndex === i;

      // Color coding based on performance
      let fillColor = '#238636'; // Standard green
      if (pct >= 85) fillColor = '#39d353'; // Vibrant green
      else if (pct >= 60) fillColor = '#2ea043'; // Mid green
      else if (pct >= 40) fillColor = '#d29922'; // Warning amber
      else fillColor = '#f85149'; // Danger red

      // Highlight on hover
      if (isHovered) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(pad.left + i * barSlot, pad.top, barSlot, chartH);
        ctx.restore();
      }

      // Draw rounded top bar
      this.drawRoundedBar(ctx, x, y, barWidth, barH, 4, isHovered ? '#58a6ff' : fillColor);

      // Percentage on top of bar
      ctx.fillStyle = isHovered ? '#58a6ff' : '#e6edf3';
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${w.completionPct}%`, x + barWidth / 2, y - 4);

      // X-axis label
      ctx.fillStyle = isHovered ? '#e6edf3' : '#848d97';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(w.shortLabel, x + barWidth / 2, pad.top + chartH + 8);

      // Sub-label (date range)
      ctx.fillStyle = '#656d76';
      ctx.font = '9px ui-monospace, monospace';
      ctx.fillText(w.dateRangeStr, x + barWidth / 2, pad.top + chartH + 24);
    });
  }

  drawMonthlyTrendChart(ctx, pad, chartW, chartH) {
    if (this.chartTitleEl) this.chartTitleEl.textContent = 'Monthly Consistency Trajectory (6 Months)';
    if (this.chartSubEl) this.chartSubEl.textContent = 'Long-term dopamine baseline stability and habit retention.';

    const months = storage.getMonthlyAnalytics(6);
    this.activeChartData = months;
    const n = months.length;
    if (n === 0) return;

    const slotW = chartW / (n - 1 || 1);
    const points = months.map((m, i) => {
      const x = pad.left + i * slotW;
      const y = pad.top + chartH - (m.completionPct / 100) * chartH;
      return { x, y, m };
    });

    this.chartBarCoords = points.map((pt, i) => ({
      x: pt.x - 15,
      y: pt.y - 15,
      w: 30,
      h: 30,
      data: pt.m,
    }));

    // Draw gradient area below line
    ctx.save();
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
    grad.addColorStop(0, 'rgba(57, 211, 83, 0.35)');
    grad.addColorStop(1, 'rgba(57, 211, 83, 0.0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, pad.top + chartH);
    points.forEach((pt) => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(points[points.length - 1].x, pad.top + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Draw trend line
    ctx.save();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#39d353';
    ctx.beginPath();
    points.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.restore();

    // Draw dots and labels
    points.forEach((pt, i) => {
      const isHovered = this.hoveredBarIndex === i;

      // Outer circle
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHovered ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? '#58a6ff' : '#39d353';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0d1117';
      ctx.stroke();

      // Percentage label
      ctx.fillStyle = isHovered ? '#58a6ff' : '#e6edf3';
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${pt.m.completionPct}%`, pt.x, pt.y - 8);

      // X-axis month label
      ctx.fillStyle = isHovered ? '#e6edf3' : '#848d97';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(pt.m.label, pt.x, pad.top + chartH + 10);
    });
  }

  drawRoundedBar(ctx, x, y, w, h, radius, fill) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- TOOLTIP INTERACTION ---
  handleChartMouseMove(e) {
    if (!this.chartBarCoords || this.chartBarCoords.length === 0) return;
    const rect = this.chartCanvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let foundIdx = -1;
    this.chartBarCoords.forEach((bar, idx) => {
      if (
        mouseX >= bar.x - 4 &&
        mouseX <= bar.x + bar.w + 4 &&
        mouseY >= bar.y - 10 &&
        mouseY <= rect.height
      ) {
        foundIdx = idx;
      }
    });

    if (foundIdx !== this.hoveredBarIndex) {
      this.hoveredBarIndex = foundIdx;
      this.renderPrimaryChart();

      if (foundIdx !== -1 && this.chartTooltip) {
        const item = this.chartBarCoords[foundIdx].data;
        this.showChartTooltip(e.clientX, e.clientY, item);
      } else {
        this.hideChartTooltip();
      }
    }
  }

  showChartTooltip(clientX, clientY, item) {
    if (!this.chartTooltip) return;

    let html = '';
    if (this.currentRange === 'weekly') {
      const breakdownRows = (item.habitBreakdown || [])
        .map(
          (h) => `
        <div class="analytics-tip-row">
          <span class="analytics-tip-label">${h.label}</span>
          <span class="analytics-tip-val">${h.completedDays}/7 (${h.pct}%)</span>
        </div>
      `
        )
        .join('');

      html = `
        <div class="analytics-tip-header">
          <strong>${item.label} (${item.dateRangeStr})</strong>
          <span class="analytics-tip-badge">${item.completionPct}% Complete</span>
        </div>
        <div class="analytics-tip-stats">
          <span>Executed: <strong>${item.totalCompleted}/${item.totalPossible}</strong></span>
          <span>100% Perfect Days: <strong>${item.perfectDays}/7</strong></span>
        </div>
        <div class="analytics-tip-breakdown">
          ${breakdownRows}
        </div>
      `;
    } else {
      const breakdownRows = (item.habitBreakdown || [])
        .map(
          (h) => `
        <div class="analytics-tip-row">
          <span class="analytics-tip-label">${h.label}</span>
          <span class="analytics-tip-val">${h.completedDays}/${h.totalDays} (${h.pct}%)</span>
        </div>
      `
        )
        .join('');

      html = `
        <div class="analytics-tip-header">
          <strong>${item.label}</strong>
          <span class="analytics-tip-badge">${item.completionPct}% Complete</span>
        </div>
        <div class="analytics-tip-stats">
          <span>Completions: <strong>${item.totalCompleted}/${item.totalPossible}</strong></span>
          <span>Days Tracked: <strong>${item.daysTracked}</strong></span>
        </div>
        <div class="analytics-tip-breakdown">
          ${breakdownRows}
        </div>
      `;
    }

    this.chartTooltip.innerHTML = html;
    this.chartTooltip.style.display = 'block';

    const tipRect = this.chartTooltip.getBoundingClientRect();
    let left = clientX + 16;
    let top = clientY - tipRect.height / 2;

    if (left + tipRect.width > window.innerWidth - 12) {
      left = clientX - tipRect.width - 16;
    }
    if (top < 10) top = 10;
    if (top + tipRect.height > window.innerHeight - 10) {
      top = window.innerHeight - tipRect.height - 10;
    }

    this.chartTooltip.style.left = `${left}px`;
    this.chartTooltip.style.top = `${top}px`;
  }

  hideChartTooltip() {
    if (this.chartTooltip) {
      this.chartTooltip.style.display = 'none';
    }
  }

  handleChartMouseLeave() {
    this.hoveredBarIndex = -1;
    this.hideChartTooltip();
    this.renderPrimaryChart();
  }

  // --- HABIT CONSISTENCY BREAKDOWN ---
  renderHabitBreakdown() {
    if (!this.breakdownListEl) return;

    const weeks = storage.getWeeklyAnalytics(4); // Last 4 weeks (28 days)
    const activeHabits = storage.getActiveHabits();
    this.breakdownListEl.innerHTML = '';

    if (activeHabits.length === 0) {
      this.breakdownListEl.innerHTML = `
        <div style="padding: 24px; text-align: center; color: var(--color-fg-muted);">
          No disciplines configured. Add custom habits to track consistency!
        </div>
      `;
      return;
    }

    // Compute last 28 days performance per habit
    const allHabits = storage.getAllHabits();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const habitStats = activeHabits.map((h) => {
      let completed = 0;
      for (let i = 0; i < 28; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = storage.formatDate(d);
        if (allHabits[dateStr] && allHabits[dateStr][h.id]) {
          completed++;
        }
      }
      const pct = Math.round((completed / 28) * 100);
      return {
        ...h,
        completed,
        total: 28,
        pct,
      };
    });

    // Sort: highest rate first
    habitStats.sort((a, b) => b.pct - a.pct);

    habitStats.forEach((h, idx) => {
      const row = document.createElement('div');
      row.className = 'analytics-habit-row';

      let statusPill = '';
      if (h.pct >= 85) {
        statusPill = `<span class="analytics-badge-optimal">Optimal (${h.pct}%)</span>`;
      } else if (h.pct >= 70) {
        statusPill = `<span class="analytics-badge-consistent">Consistent (${h.pct}%)</span>`;
      } else {
        statusPill = `<span class="analytics-badge-warning">Needs Focus (${h.pct}%)</span>`;
      }

      row.innerHTML = `
        <div class="analytics-habit-info">
          <div class="analytics-habit-name">
            <span class="analytics-habit-rank">#0${idx + 1}</span>
            <span>${h.label}</span>
            ${h.isCustom ? '<span class="Counter" style="margin-left: 6px;">Custom</span>' : ''}
          </div>
          <div class="analytics-habit-ratio">
            <span>${h.completed} / 28 days</span>
            ${statusPill}
          </div>
        </div>
        <div class="analytics-progress-track">
          <div class="analytics-progress-fill" style="width: ${h.pct}%;"></div>
        </div>
      `;

      this.breakdownListEl.appendChild(row);
    });
  }

  // --- WEEKLY DISCIPLINE CHECK MATRIX (Current 7 Days) ---
  renderWeeklyMatrix() {
    if (!this.weeklyMatrixEl) return;
    this.weeklyMatrixEl.innerHTML = '';

    const activeHabits = storage.getActiveHabits();
    const allHabits = storage.getAllHabits();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find Monday of current week
    const dayOfWeek = (today.getDay() + 6) % 7; // Monday=0, Sunday=6
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);

    const days = [];
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push({
        dateStr: storage.formatDate(d),
        label: dayNames[i],
        dayNum: d.getDate(),
        isToday: storage.formatDate(d) === storage.formatDate(today),
        isFuture: d > today,
      });
    }

    // Build matrix header
    const table = document.createElement('div');
    table.className = 'analytics-matrix-table';

    let headerHtml = `<div class="analytics-matrix-row matrix-header-row">
      <div class="matrix-cell matrix-habit-col">Discipline</div>
    `;
    days.forEach((day) => {
      headerHtml += `
        <div class="matrix-cell matrix-day-col ${day.isToday ? 'is-today' : ''}">
          <span class="matrix-day-name">${day.label}</span>
          <span class="matrix-day-num">${day.dayNum}</span>
        </div>
      `;
    });
    headerHtml += `</div>`;
    table.innerHTML = headerHtml;

    // Habit rows
    activeHabits.forEach((h) => {
      const row = document.createElement('div');
      row.className = 'analytics-matrix-row';

      let cellsHtml = `<div class="matrix-cell matrix-habit-col">
        <span class="matrix-habit-title">${h.label}</span>
      </div>`;

      days.forEach((day) => {
        const isChecked = Boolean(allHabits[day.dateStr] && allHabits[day.dateStr][h.id]);
        let checkClass = 'matrix-empty';
        if (isChecked) checkClass = 'matrix-checked';
        else if (day.isFuture) checkClass = 'matrix-future';

        cellsHtml += `
          <div class="matrix-cell matrix-day-col">
            <div class="matrix-square ${checkClass} ${day.isToday ? 'is-today-square' : ''}">
              ${isChecked ? '✔' : day.isFuture ? '&bull;' : '—'}
            </div>
          </div>
        `;
      });

      row.innerHTML = cellsHtml;
      table.appendChild(row);
    });

    this.weeklyMatrixEl.appendChild(table);
  }
}
