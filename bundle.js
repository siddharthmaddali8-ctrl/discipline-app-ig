/**
 * मुट्ठी POLICE — Universal Self-Contained Bundle
 * Zero-build, runs instantly in any browser via direct file:// double click
 * and via http:// server with full offline PWA support.
 */
(function() {
  'use strict';

  // --- STORAGE SERVICE ---
  /**
 * ApexTracker - Storage Engine
 * Ultra-fast, reactive localStorage persistence with JSON backup/restore
 * and realistic 60-day historical data generator.
 */

const STORAGE_KEYS = {
  HABITS: 'apextracker_habits_v1',
  CUSTOM_HABITS: 'apextracker_custom_habits_v1',
  GOON_STREAK: 'apextracker_goon_streak_v1',
  WORKOUTS: 'apextracker_workouts_v1',
  JOURNAL: 'apextracker_journal_v1',
  SETTINGS: 'apextracker_settings_v1',
  NUTRITION: 'mutthi_police_nutrition_v1',
  NUTRITION_TARGETS: 'mutthi_police_nutrition_targets_v1',
  NUTRITION_PRESETS: 'mutthi_police_nutrition_presets_v1',
  XP_DATA: 'mutthi_police_xp_v1',
  BADGES: 'mutthi_police_badges_v1',
  URGE_LOG: 'mutthi_police_urge_log_v1',
};

// RPG Rank Definitions
const RPG_RANKS = [
  { id: 'cadet',      label: 'Cadet',       minXP: 0,    maxXP: 200,  color: '#8b949e', icon: '🪖',  days: 0 },
  { id: 'enforcer',   label: 'Enforcer',    minXP: 200,  maxXP: 600,  color: '#58a6ff', icon: '🔵',  days: 7 },
  { id: 'inspector',  label: 'Inspector',   minXP: 600,  maxXP: 1500, color: '#d29922', icon: '⭐',  days: 14 },
  { id: 'cyber_monk', label: 'Cyber Monk',  minXP: 1500, maxXP: 3500, color: '#a371f7', icon: '🧘',  days: 30 },
  { id: 'iron_warden',label: 'Iron Warden', minXP: 3500, maxXP: 7500, color: '#39d353', icon: '🛡️', days: 60 },
  { id: 'titan',      label: 'Titan',       minXP: 7500, maxXP: null, color: '#ff7b7b', icon: '👑',  days: 90 },
];

// Badge Definitions
const BADGE_DEFS = [
  { id: 'iron_fortress',    label: 'Iron Fortress',     icon: '🛡️', desc: '7 consecutive days unbroken streak.' },
  { id: 'century_club',     label: 'Century Club',      icon: '💯', desc: '100 cumulative habit check-ins.' },
  { id: 'clean_fuel_master',label: 'Clean Fuel Master', icon: '🥗', desc: '5 consecutive days 100% clean food.' },
  { id: 'urge_destroyer',   label: 'Urge Destroyer',    icon: '🚨', desc: 'Successfully intercept 3 urges.' },
  { id: 'overload_pioneer', label: 'Overload Pioneer',  icon: '🏋️', desc: 'Log 10 completed gym sessions.' },
  { id: 'titan_protocol',   label: 'Titan Protocol',    icon: '👑', desc: 'Reach Day 90 without breaking streak.' },
  { id: 'week_perfect',     label: 'Perfect Week',      icon: '⚡', desc: '7/7 habits completed in a single week.' },
];

// Default Nutrition & Calorie Presets (Staple Foods)
const DEFAULT_FOOD_PRESETS = [
  { id: 'preset_eggs', name: '4 Boiled Eggs', mealType: 'meal1', calories: 280, protein: 24, carbs: 2, fiber: 0, classification: 'clean', icon: '🥚' },
  { id: 'preset_whey', name: '1 Scoop Whey (in water)', mealType: 'snacks', calories: 120, protein: 25, carbs: 2, fiber: 0, classification: 'clean', icon: '🥛' },
  { id: 'preset_chicken', name: '200g Grilled Chicken Breast', mealType: 'meal2', calories: 330, protein: 62, carbs: 0, fiber: 0, classification: 'clean', icon: '🍗' },
  { id: 'preset_paneer', name: '150g Paneer Bhurji / Raw', mealType: 'meal2', calories: 390, protein: 27, carbs: 6, fiber: 1, classification: 'clean', icon: '🧀' },
  { id: 'preset_oats', name: '50g Oats + 10 Almonds', mealType: 'meal1', calories: 240, protein: 8, carbs: 34, fiber: 5, classification: 'clean', icon: '🥣' },
  { id: 'preset_apple', name: '1 Medium Apple', mealType: 'snacks', calories: 95, protein: 0.5, carbs: 25, fiber: 4.4, classification: 'clean', icon: '🍎' },
  { id: 'preset_roti', name: '2 Whole Wheat Rotis', mealType: 'meal3', calories: 240, protein: 6, carbs: 40, fiber: 6, classification: 'clean', icon: '🫓' },
  { id: 'preset_dal', name: '1 Bowl Yellow Dal (150g)', mealType: 'meal3', calories: 160, protein: 11, carbs: 24, fiber: 4, classification: 'clean', icon: '🍲' },
  { id: 'preset_samosa', name: 'Samosa / Fried Snack (Cheat)', mealType: 'snacks', calories: 270, protein: 3, carbs: 32, fiber: 1, classification: 'junk', icon: '🚨' },
  { id: 'preset_cola', name: 'Sugary Soda / Cold Drink', mealType: 'snacks', calories: 140, protein: 0, carbs: 35, fiber: 0, classification: 'junk', icon: '🥤' },
];

// 6 Core Habits definition
const CORE_HABITS = [
  { id: 'gooning', label: 'Days without gooning', icon: 'shield', syncStreak: true },
  { id: 'gym', label: 'Did I go to gym or not?', icon: 'dumbbell', syncWorkout: true },
  { id: 'jog', label: 'Did I go for a jog?', icon: 'activity' },
  { id: 'neck_abs', label: 'Did I do my neck & ab exercise?', icon: 'target' },
  { id: 'diet', label: 'Did I eat what was required?', icon: 'utensils' },
  { id: 'study', label: 'Did I study for test?', icon: 'book-open' },
];

// Pre-populated 3-Day Workout Split
const WORKOUT_SPLITS = {
  day1: {
    id: 'day1',
    name: 'Chest & Triceps',
    subtitle: 'Push Hypertrophy',
    color: '#06B6D4',
    exercises: [
      { id: 'bench_press', name: 'Bench Press', target: 'Chest', defaultSets: 4 },
      { id: 'chest_press', name: 'Chest Press', target: 'Chest', defaultSets: 3 },
      { id: 'chest_flies', name: 'Chest Flies', target: 'Chest', defaultSets: 3 },
      { id: 'tricep_pushdowns', name: 'Tricep Pushdowns', target: 'Triceps', defaultSets: 4 },
      { id: 'overhead_raises', name: 'Overhead Raises', target: 'Triceps', defaultSets: 3 },
    ],
  },
  day2: {
    id: 'day2',
    name: 'Back & Biceps',
    subtitle: 'Pull Hypertrophy',
    color: '#3B82F6',
    exercises: [
      { id: 'lat_pulldowns', name: 'Lat Pulldowns', target: 'Back', defaultSets: 4 },
      { id: 'rows', name: 'Rows', target: 'Back', defaultSets: 4 },
      { id: 'lat_pullovers', name: 'Lat Pullovers', target: 'Back', defaultSets: 3 },
      { id: 'bicep_barbell_curls', name: 'Bicep Barbell Curls', target: 'Biceps', defaultSets: 4 },
      { id: 'hammer_curls', name: 'Hammer Curls', target: 'Biceps', defaultSets: 3 },
    ],
  },
  day3: {
    id: 'day3',
    name: 'Shoulder & Forearms',
    subtitle: 'Delts & Grip Strength',
    color: '#10B981',
    exercises: [
      { id: 'shoulder_press', name: 'Shoulder Press', target: 'Shoulders', defaultSets: 4 },
      { id: 'shoulder_extensions', name: 'Shoulder Extensions', target: 'Shoulders', defaultSets: 3 },
      { id: 'cable_pulls', name: 'Cable Pulls', target: 'Rear Delts', defaultSets: 3 },
      { id: 'face_hugs', name: 'Face Hugs', target: 'Rear Delts', defaultSets: 3 },
      { id: 'forearm_curls', name: 'Forearm Curls', target: 'Forearms', defaultSets: 4 },
    ],
  },
};

class StorageService {
  constructor() {
    this.listeners = new Set();
    this.initDefaultSettings();
    this.ensureStreakIntegrity();
  }

  // Subscribe to storage changes
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(event, data) {
    this.listeners.forEach((listener) => {
      try {
        listener(event, data);
      } catch (err) {
        console.error('Storage listener error:', err);
      }
    });
  }

  // Helper to format date as YYYY-MM-DD
  formatDate(dateObj = new Date()) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getTodayKey() {
    return this.formatDate(new Date());
  }

  parseDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  // Settings
  initDefaultSettings() {
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      const defaultSettings = {
        weightUnit: 'kg', // or 'lbs'
        soundEnabled: true,
        vibrateEnabled: true,
        theme: 'cyber-dark',
      };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
    }
  }

  getSettings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || { weightUnit: 'kg' };
    } catch {
      return { weightUnit: 'kg' };
    }
  }

  updateSettings(newSettings) {
    const current = this.getSettings();
    const updated = { ...current, ...newSettings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    this.notify('settings_updated', updated);
    return updated;
  }

  // --- GOONING STREAK LOGIC ---
  getStreakData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOON_STREAK);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    const defaultData = {
      currentStreak: 0,
      bestStreak: 0,
      startDate: this.formatDate(),
      lastResetDate: null,
      history: [],
    };
    localStorage.setItem(STORAGE_KEYS.GOON_STREAK, JSON.stringify(defaultData));
    return defaultData;
  }

  saveStreakData(data) {
    localStorage.setItem(STORAGE_KEYS.GOON_STREAK, JSON.stringify(data));
    this.notify('streak_updated', data);
  }

  resetGoonStreak(reason = 'Manual reset') {
    const data = this.getStreakData();
    const today = this.formatDate();
    const prevStreak = data.currentStreak;

    data.history.push({
      date: today,
      streakAchieved: prevStreak,
      reason,
      timestamp: Date.now(),
    });

    data.currentStreak = 0;
    data.lastResetDate = today;
    data.startDate = today;
    this.saveStreakData(data);

    // Sync habit for today
    const habits = this.getHabits(today);
    if (habits.gooning) {
      this.setHabit(today, 'gooning', false);
    }

    this.notify('streak_reset', { prevStreak, today });
    return data;
  }

  incrementGoonStreak() {
    const data = this.getStreakData();
    data.currentStreak += 1;
    if (data.currentStreak > (data.bestStreak || 0)) {
      data.bestStreak = data.currentStreak;
    }
    this.saveStreakData(data);
    return data;
  }

  decrementGoonStreak() {
    const data = this.getStreakData();
    if (data.currentStreak > 0) {
      data.currentStreak -= 1;
    }
    this.saveStreakData(data);
    return data;
  }

  ensureStreakIntegrity() {
    const data = this.getStreakData();
    if (data.currentStreak > (data.bestStreak || 0)) {
      data.bestStreak = data.currentStreak;
      this.saveStreakData(data);
    }
  }

  getStreakTier(streak) {
    if (streak === 0) return { title: 'Cadet // Day Zero', level: 0, color: '#7d8590', desc: 'Protocol Initialized' };
    if (streak < 3) return { title: 'Iron Grip // Lvl 1', level: 1, color: '#58a6ff', desc: 'Early Momentum' };
    if (streak < 7) return { title: 'Sub-Inspector // Lvl 2', level: 2, color: '#38bdf8', desc: 'Dopamine Shield Locked' };
    if (streak < 14) return { title: 'Inspector // Lvl 3', level: 3, color: '#2ea043', desc: 'Neural Rewiring Active' };
    if (streak < 30) return { title: 'Commissioner // Lvl 4', level: 4, color: '#39d353', desc: 'High Neurological Command' };
    if (streak < 60) return { title: 'Director General // Lvl 5', level: 5, color: '#a371f7', desc: 'Unshakable Self-Mastery' };
    return { title: 'Supreme Commander', level: 6, color: '#f0883e', desc: 'Master of Will' };
  }

  // --- CUSTOM HABITS PERSISTENCE ---
  getCustomHabits() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_HABITS)) || [];
    } catch {
      return [];
    }
  }

  saveCustomHabits(list) {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_HABITS, JSON.stringify(list));
    this.notify('custom_habits_updated', list);
  }

  addCustomHabit(label, icon = 'target') {
    const trimmed = (label || '').trim();
    if (!trimmed) return null;
    const list = this.getCustomHabits();
    const newHabit = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      label: trimmed,
      icon: icon || 'target',
      isCustom: true,
      createdAt: Date.now(),
    };
    list.push(newHabit);
    this.saveCustomHabits(list);
    return newHabit;
  }

  deleteCustomHabit(habitId) {
    let list = this.getCustomHabits();
    list = list.filter((h) => h.id !== habitId);
    this.saveCustomHabits(list);
    return list;
  }

  getActiveHabits() {
    const custom = this.getCustomHabits();
    return [...CORE_HABITS, ...custom];
  }

  // --- HABITS PERSISTENCE ---
  getAllHabits() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.HABITS)) || {};
    } catch {
      return {};
    }
  }

  getHabits(dateStr = this.formatDate()) {
    const all = this.getAllHabits();
    const active = this.getActiveHabits();
    const defaultHabits = {};
    active.forEach((h) => {
      defaultHabits[h.id] = false;
    });

    const dayRecord = all[dateStr] || {};
    return { ...defaultHabits, ...dayRecord };
  }

  setHabit(dateStr, habitId, isCompleted) {
    const all = this.getAllHabits();
    const current = this.getHabits(dateStr);

    const previousVal = current[habitId];
    current[habitId] = Boolean(isCompleted);
    all[dateStr] = current;
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(all));

    // Handle Streak sync for habit #1
    if (habitId === 'gooning') {
      const today = this.formatDate();
      if (dateStr === today) {
        if (!previousVal && isCompleted) {
          this.incrementGoonStreak();
        } else if (previousVal && !isCompleted) {
          this.decrementGoonStreak();
        }
      }
    }

    this.notify('habits_updated', { date: dateStr, habits: current, changedId: habitId });
    return current;
  }

  toggleHabit(dateStr, habitId) {
    const current = this.getHabits(dateStr);
    return this.setHabit(dateStr, habitId, !current[habitId]);
  }

  getCompletionRate(dateStr) {
    const habits = this.getHabits(dateStr);
    const active = this.getActiveHabits();
    const completed = active.filter((h) => habits[h.id]).length;
    const total = active.length;
    return {
      completed,
      total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      habits,
    };
  }

  // --- ANALYTICS ENGINE ---
  getWeeklyAnalytics(weeksBack = 8) {
    const allHabits = this.getAllHabits();
    const activeHabits = this.getActiveHabits();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weeks = [];
    for (let w = weeksBack - 1; w >= 0; w--) {
      const days = [];
      let totalCompletedInWeek = 0;
      let totalPossibleInWeek = 0;
      let perfectDays = 0;
      let activeDays = 0;
      const habitCounts = {};
      activeHabits.forEach((h) => (habitCounts[h.id] = 0));

      for (let d = 6; d >= 0; d--) {
        const dateObj = new Date(today);
        dateObj.setDate(today.getDate() - (w * 7 + d));
        const dateStr = this.formatDate(dateObj);
        days.push(dateStr);

        const dayHabits = allHabits[dateStr] || {};
        let dayCompleted = 0;
        activeHabits.forEach((h) => {
          if (dayHabits[h.id]) {
            dayCompleted++;
            habitCounts[h.id]++;
          }
        });

        if (dayCompleted > 0) activeDays++;
        if (activeHabits.length > 0 && dayCompleted === activeHabits.length) perfectDays++;

        totalCompletedInWeek += dayCompleted;
        totalPossibleInWeek += activeHabits.length;
      }

      const completionPct = totalPossibleInWeek > 0
        ? Math.round((totalCompletedInWeek / totalPossibleInWeek) * 100)
        : 0;

      const startD = new Date(today);
      startD.setDate(today.getDate() - (w * 7 + 6));
      const endD = new Date(today);
      endD.setDate(today.getDate() - (w * 7));

      const startMonth = startD.toLocaleString('default', { month: 'short' });
      const endMonth = endD.toLocaleString('default', { month: 'short' });
      const dateRangeStr = startMonth === endMonth
        ? `${startMonth} ${startD.getDate()}-${endD.getDate()}`
        : `${startMonth} ${startD.getDate()} - ${endMonth} ${endD.getDate()}`;

      const habitBreakdown = activeHabits.map((h) => ({
        id: h.id,
        label: h.label,
        completedDays: habitCounts[h.id],
        pct: Math.round((habitCounts[h.id] / 7) * 100),
      }));

      weeks.push({
        weekIndex: weeksBack - w,
        label: w === 0 ? 'Current Week' : `W-${w}`,
        shortLabel: w === 0 ? 'Now' : `-${w}w`,
        dateRangeStr,
        completionPct,
        perfectDays,
        activeDays,
        totalCompleted: totalCompletedInWeek,
        totalPossible: totalPossibleInWeek,
        habitBreakdown,
        days,
      });
    }

    return weeks;
  }

  getMonthlyAnalytics(monthsBack = 6) {
    const allHabits = this.getAllHabits();
    const activeHabits = this.getActiveHabits();
    const today = new Date();

    const months = [];
    for (let m = monthsBack - 1; m >= 0; m--) {
      const targetDate = new Date(today.getFullYear(), today.getMonth() - m, 1);
      const year = targetDate.getFullYear();
      const month = targetDate.getMonth();
      const monthLabel = targetDate.toLocaleString('default', { month: 'short', year: 'numeric' });
      const monthShort = targetDate.toLocaleString('default', { month: 'short' });

      const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
      const isCurrentMonth = m === 0;
      const maxDay = isCurrentMonth ? Math.min(today.getDate(), lastDayOfMonth) : lastDayOfMonth;

      let totalCompletedInMonth = 0;
      let totalPossibleInMonth = 0;
      let perfectDays = 0;
      const habitCounts = {};
      activeHabits.forEach((h) => (habitCounts[h.id] = 0));

      for (let dayNum = 1; dayNum <= maxDay; dayNum++) {
        const dObj = new Date(year, month, dayNum);
        const dateStr = this.formatDate(dObj);
        const dayHabits = allHabits[dateStr] || {};
        let dayCompleted = 0;

        activeHabits.forEach((h) => {
          if (dayHabits[h.id]) {
            dayCompleted++;
            habitCounts[h.id]++;
          }
        });

        if (activeHabits.length > 0 && dayCompleted === activeHabits.length) perfectDays++;
        totalCompletedInMonth += dayCompleted;
        totalPossibleInMonth += activeHabits.length;
      }

      const completionPct = totalPossibleInMonth > 0
        ? Math.round((totalCompletedInMonth / totalPossibleInMonth) * 100)
        : 0;

      const habitBreakdown = activeHabits.map((h) => ({
        id: h.id,
        label: h.label,
        completedDays: habitCounts[h.id],
        totalDays: maxDay,
        pct: maxDay > 0 ? Math.round((habitCounts[h.id] / maxDay) * 100) : 0,
      }));

      months.push({
        label: monthLabel,
        shortLabel: monthShort,
        completionPct,
        daysTracked: maxDay,
        perfectDays,
        totalCompleted: totalCompletedInMonth,
        totalPossible: totalPossibleInMonth,
        habitBreakdown,
      });
    }

    return months;
  }

  getAnalyticsSummary() {
    const streakData = this.getStreakData();
    const activeHabits = this.getActiveHabits();
    const allHabits = this.getAllHabits();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let completionsLast30Days = 0;
    let possibleLast30Days = 0;
    const habitScores = {};
    activeHabits.forEach((h) => (habitScores[h.id] = 0));

    for (let i = 0; i < 30; i++) {
      const dObj = new Date(today);
      dObj.setDate(today.getDate() - i);
      const dateStr = this.formatDate(dObj);
      const dayHabits = allHabits[dateStr] || {};

      activeHabits.forEach((h) => {
        if (dayHabits[h.id]) {
          completionsLast30Days++;
          habitScores[h.id]++;
        }
      });
      possibleLast30Days += activeHabits.length;
    }

    const last30DaysRate = possibleLast30Days > 0
      ? Math.round((completionsLast30Days / possibleLast30Days) * 100)
      : 0;

    let topHabit = null;
    let lowestHabit = null;
    let maxPct = -1;
    let minPct = 999;

    activeHabits.forEach((h) => {
      const pct = Math.round((habitScores[h.id] / 30) * 100);
      if (pct > maxPct) {
        maxPct = pct;
        topHabit = { ...h, pct };
      }
      if (pct < minPct) {
        minPct = pct;
        lowestHabit = { ...h, pct };
      }
    });

    return {
      currentStreak: streakData.currentStreak || 0,
      bestStreak: streakData.bestStreak || streakData.currentStreak || 0,
      last30DaysRate,
      completionsLast30Days,
      activeHabitsCount: activeHabits.length,
      topHabit,
      lowestHabit,
    };
  }

  // --- WORKOUT LOGS ---
  getAllWorkouts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKOUTS)) || [];
    } catch {
      return [];
    }
  }

  saveWorkoutSession(sessionData) {
    const workouts = this.getAllWorkouts();
    const newSession = {
      id: sessionData.id || `workout_${Date.now()}`,
      date: sessionData.date || this.formatDate(),
      timestamp: Date.now(),
      splitId: sessionData.splitId,
      splitName: sessionData.splitName,
      exercises: sessionData.exercises || [],
      duration: sessionData.duration || 45,
      notes: sessionData.notes || '',
    };

    workouts.unshift(newSession);
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));

    // Auto-mark Habit #2 (gym) for session date
    this.setHabit(newSession.date, 'gym', true);

    this.notify('workout_saved', newSession);
    return newSession;
  }

  deleteWorkoutSession(sessionId) {
    let workouts = this.getAllWorkouts();
    workouts = workouts.filter((w) => w.id !== sessionId);
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
    this.notify('workout_deleted', sessionId);
  }

  // Get previous logged workout session for an exercise to compute Week-over-Week progression
  getPreviousExercisePerformance(exerciseId, beforeDate = this.formatDate()) {
    const workouts = this.getAllWorkouts();
    for (const session of workouts) {
      if (session.date < beforeDate) {
        const foundEx = (session.exercises || []).find(
          (ex) => ex.id === exerciseId || ex.name.toLowerCase() === exerciseId.toLowerCase()
        );
        if (foundEx && foundEx.sets && foundEx.sets.length > 0) {
          const validSets = foundEx.sets.filter((s) => Number(s.weight) > 0 && Number(s.reps) > 0);
          if (validSets.length > 0) {
            const topSet = validSets.reduce((prev, curr) =>
              Number(curr.weight) > Number(prev.weight) ||
              (Number(curr.weight) === Number(prev.weight) && Number(curr.reps) > Number(prev.reps))
                ? curr
                : prev
            );
            return {
              date: session.date,
              topSet: {
                weight: Number(topSet.weight),
                reps: Number(topSet.reps),
              },
              allSets: validSets,
              totalVolume: validSets.reduce((acc, s) => acc + Number(s.weight) * Number(s.reps), 0),
            };
          }
        }
      }
    }
    return null;
  }

  // --- JOURNAL & SCORES ---
  getAllJournalEntries() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.JOURNAL)) || {};
    } catch {
      return {};
    }
  }

  getJournalEntry(dateStr = this.formatDate()) {
    const all = this.getAllJournalEntries();
    return (
      all[dateStr] || {
        date: dateStr,
        text: '',
        scores: {
          happiness: 7,
          productiveness: 7,
          gymEfficiency: 7,
        },
        tags: [],
        updatedAt: null,
      }
    );
  }

  saveJournalEntry(dateStr, entryData) {
    const all = this.getAllJournalEntries();
    const current = all[dateStr] || {};
    const updated = {
      ...current,
      date: dateStr,
      text: entryData.text !== undefined ? entryData.text : current.text || '',
      scores: {
        happiness: Number(entryData.scores?.happiness ?? current.scores?.happiness ?? 7),
        productiveness: Number(entryData.scores?.productiveness ?? current.scores?.productiveness ?? 7),
        gymEfficiency: Number(entryData.scores?.gymEfficiency ?? current.scores?.gymEfficiency ?? 7),
      },
      tags: entryData.tags || current.tags || [],
      updatedAt: Date.now(),
    };

    all[dateStr] = updated;
    localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(all));
    this.notify('journal_saved', updated);
    return updated;
  }

  deleteJournalEntry(dateStr) {
    const all = this.getAllJournalEntries();
    delete all[dateStr];
    localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(all));
    this.notify('journal_deleted', dateStr);
  }

  // ==========================================================================
  // NUTRITION & CALORIE TRACKER ENGINE (1,250 - 1,400 kcal deficit zone)
  // ==========================================================================

  getNutritionTargets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NUTRITION_TARGETS);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed reading nutrition targets', e);
    }
    return {
      minCalories: 1250,
      maxCalories: 1400,
      targetProtein: 120, // grams
      targetFiber: 30,    // grams
      targetCarbs: 140,   // grams
    };
  }

  saveNutritionTargets(targets) {
    const current = this.getNutritionTargets();
    const updated = { ...current, ...targets };
    localStorage.setItem(STORAGE_KEYS.NUTRITION_TARGETS, JSON.stringify(updated));
    this.notify('nutrition_targets_updated', updated);
    return updated;
  }

  getAllNutritionLogs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NUTRITION);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.warn('Failed parsing nutrition data', e);
      return {};
    }
  }

  getNutritionLog(dateStr = this.getTodayKey()) {
    const all = this.getAllNutritionLogs();
    if (!all[dateStr]) {
      return {
        date: dateStr,
        meals: {
          meal1: [],
          meal2: [],
          meal3: [],
          snacks: [],
        },
        vlogNote: '',
        hungerRating: 3,
        updatedAt: Date.now(),
      };
    }
    // Ensure meal arrays exist
    const log = all[dateStr];
    if (!log.meals) log.meals = {};
    if (!Array.isArray(log.meals.meal1)) log.meals.meal1 = [];
    if (!Array.isArray(log.meals.meal2)) log.meals.meal2 = [];
    if (!Array.isArray(log.meals.meal3)) log.meals.meal3 = [];
    if (!Array.isArray(log.meals.snacks)) log.meals.snacks = [];
    return log;
  }

  addFoodItem(dateStr, mealType, itemData) {
    const all = this.getAllNutritionLogs();
    const dayLog = this.getNutritionLog(dateStr);
    const validMeals = ['meal1', 'meal2', 'meal3', 'snacks'];
    const targetMeal = validMeals.includes(mealType) ? mealType : 'meal1';

    const newItem = {
      id: 'food_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name: itemData.name.trim() || 'Food Item',
      calories: Math.max(0, Math.round(Number(itemData.calories) || 0)),
      protein: Math.max(0, parseFloat(Number(itemData.protein || 0).toFixed(1))),
      carbs: Math.max(0, parseFloat(Number(itemData.carbs || 0).toFixed(1))),
      fiber: Math.max(0, parseFloat(Number(itemData.fiber || 0).toFixed(1))),
      classification: itemData.classification === 'junk' ? 'junk' : 'clean',
      note: (itemData.note || '').trim(),
      timestamp: Date.now(),
    };

    dayLog.meals[targetMeal].push(newItem);
    dayLog.updatedAt = Date.now();
    all[dateStr] = dayLog;
    localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(all));

    this.notify('nutrition_updated', { dateStr, mealType, action: 'add', item: newItem });
    return newItem;
  }

  deleteFoodItem(dateStr, mealType, itemId) {
    const all = this.getAllNutritionLogs();
    const dayLog = this.getNutritionLog(dateStr);
    if (!dayLog.meals[mealType]) return false;

    const initialLen = dayLog.meals[mealType].length;
    dayLog.meals[mealType] = dayLog.meals[mealType].filter((item) => item.id !== itemId);

    if (dayLog.meals[mealType].length !== initialLen) {
      dayLog.updatedAt = Date.now();
      all[dateStr] = dayLog;
      localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(all));
      this.notify('nutrition_updated', { dateStr, mealType, action: 'delete', itemId });
      return true;
    }
    return false;
  }

  saveFoodVlogNote(dateStr, noteText, hungerRating = null) {
    const all = this.getAllNutritionLogs();
    const dayLog = this.getNutritionLog(dateStr);
    dayLog.vlogNote = noteText.trim();
    if (hungerRating !== null) {
      dayLog.hungerRating = Number(hungerRating) || 3;
    }
    dayLog.updatedAt = Date.now();
    all[dateStr] = dayLog;
    localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(all));
    this.notify('nutrition_updated', { dateStr, action: 'note_updated' });
    return dayLog;
  }

  getDailyNutritionTotals(dateStr = this.getTodayKey()) {
    const log = this.getNutritionLog(dateStr);
    const targets = this.getNutritionTargets();

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFiber = 0;
    let cleanCalories = 0;
    let junkCalories = 0;
    let cleanCount = 0;
    let junkCount = 0;

    const mealSubtotals = {
      meal1: { calories: 0, protein: 0, carbs: 0, fiber: 0, count: 0 },
      meal2: { calories: 0, protein: 0, carbs: 0, fiber: 0, count: 0 },
      meal3: { calories: 0, protein: 0, carbs: 0, fiber: 0, count: 0 },
      snacks: { calories: 0, protein: 0, carbs: 0, fiber: 0, count: 0 },
    };

    ['meal1', 'meal2', 'meal3', 'snacks'].forEach((mKey) => {
      const items = log.meals[mKey] || [];
      items.forEach((it) => {
        const cal = it.calories || 0;
        const p = it.protein || 0;
        const c = it.carbs || 0;
        const f = it.fiber || 0;

        totalCalories += cal;
        totalProtein += p;
        totalCarbs += c;
        totalFiber += f;

        mealSubtotals[mKey].calories += cal;
        mealSubtotals[mKey].protein += p;
        mealSubtotals[mKey].carbs += c;
        mealSubtotals[mKey].fiber += f;
        mealSubtotals[mKey].count += 1;

        if (it.classification === 'junk') {
          junkCalories += cal;
          junkCount += 1;
        } else {
          cleanCalories += cal;
          cleanCount += 1;
        }
      });
    });

    // Fix decimals
    totalProtein = parseFloat(totalProtein.toFixed(1));
    totalCarbs = parseFloat(totalCarbs.toFixed(1));
    totalFiber = parseFloat(totalFiber.toFixed(1));

    // Target Range evaluation (1250 - 1400 kcal)
    let status = 'under'; // 'under' | 'target' | 'over'
    let statusLabel = 'UNDER FLOOR';
    let delta = 0;

    if (totalCalories < targets.minCalories) {
      status = 'under';
      statusLabel = `EAT ${targets.minCalories - totalCalories} KCAL TO REACH DEFICIT FLOOR`;
      delta = targets.minCalories - totalCalories;
    } else if (totalCalories <= targets.maxCalories) {
      status = 'target';
      statusLabel = '🎯 DEFICIT TARGET ZONE LOCKED IN';
      delta = targets.maxCalories - totalCalories;
    } else {
      status = 'over';
      statusLabel = `⚠️ EXCEEDED TARGET CEILING BY ${totalCalories - targets.maxCalories} KCAL`;
      delta = totalCalories - targets.maxCalories;
    }

    const cleanRatio = totalCalories > 0 ? Math.round((cleanCalories / totalCalories) * 100) : 100;

    return {
      date: dateStr,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFiber,
      cleanCalories,
      junkCalories,
      cleanCount,
      junkCount,
      cleanRatio,
      targets,
      status,
      statusLabel,
      delta,
      mealSubtotals,
      vlogNote: log.vlogNote || '',
      hungerRating: log.hungerRating || 3,
    };
  }

  getFoodPresets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NUTRITION_PRESETS);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed reading food presets', e);
    }
    return DEFAULT_FOOD_PRESETS;
  }

  saveFoodPreset(presetData) {
    const current = this.getFoodPresets();
    const newPreset = {
      id: 'preset_' + Date.now(),
      name: presetData.name.trim(),
      mealType: presetData.mealType || 'meal1',
      calories: Math.max(0, Math.round(Number(presetData.calories) || 0)),
      protein: Math.max(0, parseFloat(Number(presetData.protein || 0).toFixed(1))),
      carbs: Math.max(0, parseFloat(Number(presetData.carbs || 0).toFixed(1))),
      fiber: Math.max(0, parseFloat(Number(presetData.fiber || 0).toFixed(1))),
      classification: presetData.classification === 'junk' ? 'junk' : 'clean',
      icon: presetData.icon || '🍽️',
    };
    current.push(newPreset);
    localStorage.setItem(STORAGE_KEYS.NUTRITION_PRESETS, JSON.stringify(current));
    this.notify('presets_updated', current);
    return newPreset;
  }

  deleteFoodPreset(presetId) {
    const current = this.getFoodPresets().filter((p) => p.id !== presetId);
    localStorage.setItem(STORAGE_KEYS.NUTRITION_PRESETS, JSON.stringify(current));
    this.notify('presets_updated', current);
    return true;
  }

  // ==========================================================================
  // RPG XP ENGINE, RANK SYSTEM, BADGE AWARDS & URGE LOGGING
  // ==========================================================================

  getXPData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.XP_DATA);
      if (raw) return JSON.parse(raw);
    } catch (e) { console.warn('XP data parse error', e); }
    return {
      totalXP: 0,
      urgesIntercepted: 0,
      lastCalculated: null,
    };
  }

  saveXPData(data) {
    localStorage.setItem(STORAGE_KEYS.XP_DATA, JSON.stringify(data));
  }

  calculateTotalXP() {
    let xp = 0;

    // XP from habits (+10 per check-in)
    const allHabits = this.getAllHabits();
    Object.values(allHabits).forEach((day) => {
      Object.values(day).forEach((val) => {
        if (val === true) xp += 10;
      });
    });

    // XP from workouts (+30 per session)
    const workouts = this.getAllWorkouts();
    xp += workouts.length * 30;

    // XP from nutrition deficit target days (+25 per day in zone)
    const allNutrition = this.getAllNutritionLogs();
    Object.keys(allNutrition).forEach((dateKey) => {
      const totals = this.getDailyNutritionTotals(dateKey);
      if (totals.status === 'target') xp += 25;
    });

    // XP from urge interceptions (+50 each, stored separately)
    const xpData = this.getXPData();
    xp += (xpData.urgesIntercepted || 0) * 50;

    return xp;
  }

  getCurrentRank() {
    const xp = this.calculateTotalXP();
    let rank = RPG_RANKS[0];
    for (const r of RPG_RANKS) {
      if (xp >= r.minXP) rank = r;
    }
    const nextRank = RPG_RANKS.find((r) => r.minXP > rank.minXP) || null;
    const progressXP = xp - rank.minXP;
    const rangeXP = nextRank ? nextRank.minXP - rank.minXP : 1;
    const progressPct = nextRank ? Math.min(100, Math.round((progressXP / rangeXP) * 100)) : 100;

    return { rank, nextRank, totalXP: xp, progressXP, rangeXP, progressPct };
  }

  logUrgeInterception() {
    const data = this.getXPData();
    data.urgesIntercepted = (data.urgesIntercepted || 0) + 1;
    data.lastUpdated = Date.now();
    this.saveXPData(data);

    // Store urge event
    const log = this.getUrgeLog();
    log.push({ timestamp: Date.now(), date: this.formatDate() });
    localStorage.setItem(STORAGE_KEYS.URGE_LOG, JSON.stringify(log));

    // Award badges
    this.checkAndAwardBadges();
    this.notify('xp_updated', { source: 'urge', xpAwarded: 50 });
    return 50;
  }

  getUrgeLog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.URGE_LOG);
      if (raw) return JSON.parse(raw);
    } catch (e) { console.warn('Urge log parse error', e); }
    return [];
  }

  getUnlockedBadges() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BADGES);
      if (raw) return JSON.parse(raw);
    } catch (e) { console.warn('Badges parse error', e); }
    return {};
  }

  checkAndAwardBadges() {
    const unlocked = this.getUnlockedBadges();
    const newlyUnlocked = [];

    // Iron Fortress: 7-day streak
    if (!unlocked['iron_fortress']) {
      const streak = this.getStreakData().currentStreak;
      if (streak >= 7) {
        unlocked['iron_fortress'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('iron_fortress');
      }
    }

    // Century Club: 100+ habit check-ins
    if (!unlocked['century_club']) {
      const allHabits = this.getAllHabits();
      let totalCheckins = 0;
      Object.values(allHabits).forEach((day) => {
        Object.values(day).forEach((val) => { if (val === true) totalCheckins++; });
      });
      if (totalCheckins >= 100) {
        unlocked['century_club'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('century_club');
      }
    }

    // Urge Destroyer: 3+ urges intercepted
    if (!unlocked['urge_destroyer']) {
      const data = this.getXPData();
      if ((data.urgesIntercepted || 0) >= 3) {
        unlocked['urge_destroyer'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('urge_destroyer');
      }
    }

    // Overload Pioneer: 10+ workouts
    if (!unlocked['overload_pioneer']) {
      const workouts = this.getAllWorkouts();
      if (workouts.length >= 10) {
        unlocked['overload_pioneer'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('overload_pioneer');
      }
    }

    // Titan Protocol: 90-day streak
    if (!unlocked['titan_protocol']) {
      const streak = this.getStreakData().currentStreak;
      if (streak >= 90) {
        unlocked['titan_protocol'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('titan_protocol');
      }
    }

    // Perfect Week: 7/7 habits in current week
    if (!unlocked['week_perfect']) {
      const today = new Date();
      const dow = (today.getDay() + 6) % 7; // Mon=0
      let allPerfect = true;
      const activeHabits = this.getActiveHabits();
      for (let i = 0; i <= dow; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - (dow - i));
        const dateKey = this.formatDate(d);
        const dayData = this.getHabits(dateKey);
        const dayComplete = activeHabits.every((h) => dayData[h.id] === true);
        if (!dayComplete) { allPerfect = false; break; }
      }
      if (allPerfect && dow >= 6) {
        unlocked['week_perfect'] = { unlockedAt: Date.now() };
        newlyUnlocked.push('week_perfect');
      }
    }

    if (newlyUnlocked.length > 0) {
      localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(unlocked));
      this.notify('badges_updated', { newlyUnlocked });
    }

    return { unlocked, newlyUnlocked };
  }

  // --- EXPORT & IMPORT ---
  exportBackupJSON() {
    const backup = {
      version: '1.1.0',
      exportedAt: new Date().toISOString(),
      app: 'Mutthi Police',
      data: {
        habits: this.getAllHabits(),
        customHabits: this.getCustomHabits(),
        goonStreak: this.getStreakData(),
        workouts: this.getAllWorkouts(),
        journal: this.getAllJournalEntries(),
        nutrition: this.getAllNutritionLogs(),
        nutritionTargets: this.getNutritionTargets(),
        nutritionPresets: this.getFoodPresets(),
        xpData: this.getXPData(),
        badges: this.getUnlockedBadges(),
        urgeLog: this.getUrgeLog(),
        settings: this.getSettings(),
      },
    };
    return JSON.stringify(backup, null, 2);
  }

  importBackupJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.data || typeof parsed.data !== 'object') {
        throw new Error('Invalid Mutthi Police backup structure');
      }

      if (parsed.data.habits) {
        localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(parsed.data.habits));
      }
      if (parsed.data.customHabits) {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_HABITS, JSON.stringify(parsed.data.customHabits));
      }
      if (parsed.data.goonStreak) {
        localStorage.setItem(STORAGE_KEYS.GOON_STREAK, JSON.stringify(parsed.data.goonStreak));
      }
      if (parsed.data.workouts) {
        localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(parsed.data.workouts));
      }
      if (parsed.data.journal) {
        localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(parsed.data.journal));
      }
      if (parsed.data.nutrition) {
        localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(parsed.data.nutrition));
      }
      if (parsed.data.nutritionTargets) {
        localStorage.setItem(STORAGE_KEYS.NUTRITION_TARGETS, JSON.stringify(parsed.data.nutritionTargets));
      }
      if (parsed.data.nutritionPresets) {
        localStorage.setItem(STORAGE_KEYS.NUTRITION_PRESETS, JSON.stringify(parsed.data.nutritionPresets));
      }
      if (parsed.data.xpData) {
        localStorage.setItem(STORAGE_KEYS.XP_DATA, JSON.stringify(parsed.data.xpData));
      }
      if (parsed.data.badges) {
        localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(parsed.data.badges));
      }
      if (parsed.data.urgeLog) {
        localStorage.setItem(STORAGE_KEYS.URGE_LOG, JSON.stringify(parsed.data.urgeLog));
      }
      if (parsed.data.settings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(parsed.data.settings));
      }

      this.notify('backup_restored', parsed);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  clearAllData() {
    localStorage.removeItem(STORAGE_KEYS.HABITS);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_HABITS);
    localStorage.removeItem(STORAGE_KEYS.GOON_STREAK);
    localStorage.removeItem(STORAGE_KEYS.WORKOUTS);
    localStorage.removeItem(STORAGE_KEYS.JOURNAL);
    localStorage.removeItem(STORAGE_KEYS.NUTRITION);
    localStorage.removeItem(STORAGE_KEYS.NUTRITION_TARGETS);
    localStorage.removeItem(STORAGE_KEYS.NUTRITION_PRESETS);
    localStorage.removeItem(STORAGE_KEYS.XP_DATA);
    localStorage.removeItem(STORAGE_KEYS.BADGES);
    localStorage.removeItem(STORAGE_KEYS.URGE_LOG);
    this.initDefaultSettings();
    this.notify('data_cleared', null);
  }

  // --- REALISTIC 60-DAY SAMPLE SEEDER ---
  seedSampleData() {
    const today = new Date();
    const habitsData = {};
    const journalData = {};
    const workoutSessions = [];

    const motivationalSnippets = [
      'Crushed back & biceps today. Lat pullovers felt exceptionally deep. Mindset locked.',
      'Solid day of productivity. Covered 3 full chapters for upcoming exam. Diet on point with 180g protein.',
      'Slight fatigue in the morning, but forced myself to do the ab circuit. Discipline over motivation.',
      'Chest press PR achieved today: hit 82.5 kg for clean sets! Kept dopamine baseline immaculate.',
      'Delts on fire from face hugs and cable pulls. High mental clarity throughout deep work blocks.',
      'Consistency is becoming an instinct. No urge to slip. The cyber monk routine is locked in.',
      'Great jog in the morning mist. 5km completed in 24 mins. Energy levels remained high all afternoon.',
    ];

    const tagsPool = ['#Discipline', '#PR', '#ExamPrep', '#CleanDiet', '#DeepWork', '#Cardio', '#GripStrength'];

    let streakCounter = 18;
    let bestStreak = 24;

    // Generate past 60 days
    for (let i = 59; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = this.formatDate(d);

      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const dayMod = i % 4;

      const completedGoon = i <= 18 ? true : Math.random() > 0.18;
      const completedGym = dayMod !== 0;
      const completedJog = isWeekend || Math.random() > 0.4;
      const completedNeckAbs = Math.random() > 0.25;
      const completedDiet = Math.random() > 0.2;
      const completedStudy = !isWeekend ? Math.random() > 0.15 : Math.random() > 0.5;

      habitsData[dateStr] = {
        gooning: completedGoon,
        gym: completedGym,
        jog: completedJog,
        neck_abs: completedNeckAbs,
        diet: completedDiet,
        study: completedStudy,
      };

      // Workouts generation (every gym day)
      if (completedGym && i % 2 === 0) {
        const splitKeys = ['day1', 'day2', 'day3'];
        const splitKey = splitKeys[(60 - i) % 3];
        const splitConfig = WORKOUT_SPLITS[splitKey];

        const progressionFactor = 1 + (60 - i) * 0.003;

        const sessionExercises = splitConfig.exercises.map((ex) => {
          let baseWeight = 50;
          if (ex.id === 'bench_press') baseWeight = 70;
          if (ex.id === 'chest_press') baseWeight = 65;
          if (ex.id === 'chest_flies') baseWeight = 20;
          if (ex.id === 'tricep_pushdowns') baseWeight = 35;
          if (ex.id === 'overhead_raises') baseWeight = 25;
          if (ex.id === 'lat_pulldowns') baseWeight = 60;
          if (ex.id === 'rows') baseWeight = 65;
          if (ex.id === 'lat_pullovers') baseWeight = 28;
          if (ex.id === 'bicep_barbell_curls') baseWeight = 32.5;
          if (ex.id === 'hammer_curls') baseWeight = 16;
          if (ex.id === 'shoulder_press') baseWeight = 45;
          if (ex.id === 'shoulder_extensions') baseWeight = 14;
          if (ex.id === 'cable_pulls') baseWeight = 22.5;
          if (ex.id === 'face_hugs') baseWeight = 25;
          if (ex.id === 'forearm_curls') baseWeight = 20;

          const currentWeight = Math.round((baseWeight * progressionFactor) / 2.5) * 2.5;
          const sets = [];
          for (let s = 1; s <= ex.defaultSets; s++) {
            sets.push({
              setNum: s,
              weight: currentWeight,
              reps: 8 + (s % 3) * 2,
              completed: true,
            });
          }
          return {
            id: ex.id,
            name: ex.name,
            target: ex.target,
            sets,
          };
        });

        workoutSessions.push({
          id: `sample_workout_${dateStr}`,
          date: dateStr,
          timestamp: d.getTime(),
          splitId: splitConfig.id,
          splitName: splitConfig.name,
          exercises: sessionExercises,
          duration: 50 + (i % 20),
          notes: `Solid session for ${splitConfig.name}. Strong form maintained across all working sets.`,
        });
      }

      // Journal entry
      if (i % 2 === 0 || i === 0) {
        const hScore = Math.min(10, Math.max(5, Math.floor(7 + Math.sin(i) * 3)));
        const pScore = Math.min(10, Math.max(6, Math.floor(8 + Math.cos(i) * 2)));
        const gScore = completedGym ? Math.min(10, Math.floor(7 + Math.random() * 3)) : 5;

        journalData[dateStr] = {
          date: dateStr,
          text: `### Daily Focus & Reflections\n\n${motivationalSnippets[i % motivationalSnippets.length]}\n\n- **Primary Win**: Executed all priorities without hesitation.\n- **Energy State**: High focus, minimal distractions.\n- **Tomorrow's Target**: Advance study block and keep progressive overload moving forward.`,
          scores: {
            happiness: hScore,
            productiveness: pScore,
            gymEfficiency: gScore,
          },
          tags: [tagsPool[i % tagsPool.length], tagsPool[(i + 2) % tagsPool.length]],
          updatedAt: d.getTime(),
        };
      }
    }

    if (this.getCustomHabits().length === 0) {
      this.saveCustomHabits([
        {
          id: 'custom_reading',
          label: 'Read 10+ pages of high-value book',
          icon: 'book',
          isCustom: true,
          createdAt: Date.now() - 60 * 86400000,
        },
      ]);
    }

    // Seed sample nutrition log for today
    const todayKeyStr = this.formatDate(today);
    const sampleNutrition = {
      [todayKeyStr]: {
        date: todayKeyStr,
        meals: {
          meal1: [
            { id: 'sample_f1', name: '4 Boiled Whole Eggs', calories: 280, protein: 24, carbs: 2, fiber: 0, classification: 'clean', note: 'Fast broken at 11 AM with black coffee', timestamp: Date.now() - 14400000 },
            { id: 'sample_f2', name: '1 Medium Apple', calories: 95, protein: 0.5, carbs: 25, fiber: 4.4, classification: 'clean', note: '', timestamp: Date.now() - 14000000 },
          ],
          meal2: [
            { id: 'sample_f3', name: 'Grilled Chicken Breast 200g', calories: 330, protein: 62, carbs: 0, fiber: 0, classification: 'clean', note: 'Pre-workout meal with hot sauce', timestamp: Date.now() - 7200000 },
            { id: 'sample_f4', name: 'Cucumber Salad Bowl', calories: 45, protein: 2, carbs: 9, fiber: 3, classification: 'clean', note: '', timestamp: Date.now() - 7000000 },
          ],
          meal3: [
            { id: 'sample_f5', name: 'Paneer Bhurji 150g & 1 Roti', calories: 480, protein: 30, carbs: 26, fiber: 4, classification: 'clean', note: 'Dinner recovery block', timestamp: Date.now() - 1800000 },
          ],
          snacks: [
            { id: 'sample_f6', name: '1 Scoop Whey in Water', calories: 120, protein: 25, carbs: 2, fiber: 0, classification: 'clean', note: 'Post gym sip', timestamp: Date.now() - 3600000 },
          ],
        },
        vlogNote: 'Deficit dialed in at 1350 kcal. Energy steady all day, zero cravings.',
        hungerRating: 2,
        updatedAt: Date.now(),
      },
    };
    localStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(sampleNutrition));

    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habitsData));
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workoutSessions));
    localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(journalData));
    localStorage.setItem(
      STORAGE_KEYS.GOON_STREAK,
      JSON.stringify({
        currentStreak: streakCounter,
        bestStreak: bestStreak,
        startDate: this.formatDate(new Date(Date.now() - streakCounter * 86400000)),
        lastResetDate: this.formatDate(new Date(Date.now() - (streakCounter + 1) * 86400000)),
        history: [
          {
            date: this.formatDate(new Date(Date.now() - 40 * 86400000)),
            streakAchieved: 24,
            reason: 'Late night phone trigger',
            timestamp: Date.now() - 40 * 86400000,
          },
        ],
      })
    );

    this.notify('sample_seeded', null);
    return { success: true, daysSeeded: 60 };
  }
}

const storage = new StorageService();


  // Expose storage & constants globally
  window.ApexStorage = storage;
  window.CORE_HABITS = CORE_HABITS;
  window.WORKOUT_SPLITS = WORKOUT_SPLITS;
  window.DEFAULT_FOOD_PRESETS = DEFAULT_FOOD_PRESETS;
  window.RPG_RANKS = RPG_RANKS;
  window.BADGE_DEFS = BADGE_DEFS;

  // --- DASHBOARD CONTROLLER ---
  /**
 * ApexTracker - Dashboard Module (Page 1)
 * Manages streak counter, core habit checklist, and 365-day GitHub-style heatmap.
 */


class DashboardController {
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


  // --- WORKOUT CONTROLLER ---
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


class WorkoutController {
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


  // --- NOTEWALL CONTROLLER ---
  /**
 * ApexTracker - Daily Notewall & Performance Scores Module (Page 3)
 * Features:
 * - Markdown Journal Editor with Live Preview toggle & Quick Tags
 * - 3 Key Performance Sliders (1–10 Ratings): Happiness, Productiveness, Gym Efficiency
 * - Dynamic color-grading & qualitative mood badges
 * - Chronological Past Entries Log with Search & Filter
 */


class NotewallController {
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


  // --- ANALYTICS CONTROLLER ---
  /**
 * Mutthi Police — Analytics & Consistency Engine
 * Generates pure Canvas 2D weekly & monthly discipline charts,
 * habit performance breakdowns, and consistency metrics without external libraries.
 */


class AnalyticsController {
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


  // --- NUTRITION CONTROLLER ---
  /**
 * Mutthi Police — Nutrition & Calorie Tracking Controller ("Mess Hall Protocol")
 * Tracks Meal 1, Meal 2, Meal 3, and Snacks, classifies Clean vs. Contraband foods,
 * monitors daily macros (Protein, Carbs, Fiber), and regulates the 1,250 - 1,400 kcal deficit zone.
 */


class NutritionController {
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


  // --- EMERGENCY CONTROLLER ---
  /**
 * Mutthi Police — Emergency Urge Interception Controller
 * 60-second Box Breathing visual guide, reality check quotes,
 * physical action prompts, and victory logging (+50 XP).
 */


class EmergencyController {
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


  // --- PHYSIQUE CONTROLLER ---
  /**
 * Mutthi Police — Physique Vault Controller
 * Private local photo storage via IndexedDB, Before/After slider, and timeline gallery.
 * 100% offline — no cloud, no server, no upload.
 */


const PHOTO_DB_NAME = 'MutthiPolicePhysiqueDB';
const PHOTO_DB_VERSION = 1;
const PHOTO_STORE = 'physiquePhotos';

class PhysiqueController {
  constructor(app) {
    this.app = app;
    this.db = null;
    this.photos = [];
    this.beforePhotoId = null;
    this.afterPhotoId = null;
    this.sliderDragging = false;

    this.initDB().then(() => {
      this.initElements();
      this.bindEvents();
      this.render();
    });
  }

  // --- IndexedDB Setup ---
  initDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(PHOTO_DB_NAME, PHOTO_DB_VERSION);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          const store = db.createObjectStore(PHOTO_STORE, { keyPath: 'id', autoIncrement: true });
          store.createIndex('date', 'date', { unique: false });
        }
      };

      req.onsuccess = (e) => {
        this.db = e.target.result;
        resolve();
      };

      req.onerror = (e) => {
        console.warn('PhysiqueDB open failed:', e.target.error);
        reject(e.target.error);
      };
    });
  }

  savePhoto(photoData) {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('DB not initialized');
      const tx = this.db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.add(photoData);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  getAllPhotos() {
    return new Promise((resolve, reject) => {
      if (!this.db) return resolve([]);
      const tx = this.db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  deletePhoto(id) {
    return new Promise((resolve, reject) => {
      if (!this.db) return reject('DB not initialized');
      const tx = this.db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // --- UI Init ---
  initElements() {
    this.container = document.getElementById('view-physique');
    this.galleryEl = document.getElementById('physique-gallery-grid');
    this.uploadInput = document.getElementById('physique-upload-input');
    this.uploadWeightInput = document.getElementById('physique-upload-weight');
    this.uploadNoteInput = document.getElementById('physique-upload-note');
    this.uploadAngleSelect = document.getElementById('physique-upload-angle');
    this.btnUpload = document.getElementById('btn-physique-upload');
    this.uploadPreviewEl = document.getElementById('physique-upload-preview');
    this.emptyStateEl = document.getElementById('physique-empty-state');

    // Before/After Slider
    this.sliderSection = document.getElementById('physique-comparison-section');
    this.beforeImg = document.getElementById('compare-before-img');
    this.afterImg = document.getElementById('compare-after-img');
    this.sliderDivider = document.getElementById('compare-slider-divider');
    this.sliderHandle = document.getElementById('compare-slider-handle');
    this.beforeSelect = document.getElementById('compare-before-select');
    this.afterSelect = document.getElementById('compare-after-select');
    this.comparisonWrap = document.getElementById('compare-wrap');

    this.statsPhotoCount = document.getElementById('physique-stat-photos');
    this.statsLatestWeight = document.getElementById('physique-stat-weight');
    this.statsFirstWeight = document.getElementById('physique-stat-first-weight');
    this.statsWeightDelta = document.getElementById('physique-stat-delta');
  }

  bindEvents() {
    // Photo upload file picker
    if (this.uploadInput) {
      this.uploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (this.uploadPreviewEl) {
            this.uploadPreviewEl.src = ev.target.result;
            this.uploadPreviewEl.style.display = 'block';
          }
          this._pendingPhotoData = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    // Upload save button
    if (this.btnUpload) {
      this.btnUpload.addEventListener('click', async () => {
        if (!this._pendingPhotoData) {
          this.app.showToast('Please select a photo first.', 'error');
          return;
        }

        const weight = parseFloat(this.uploadWeightInput?.value) || null;
        const note = (this.uploadNoteInput?.value || '').trim();
        const angle = this.uploadAngleSelect?.value || 'front';

        const photoRecord = {
          date: storage.getTodayKey(),
          timestamp: Date.now(),
          angle,
          weight,
          note,
          dataUrl: this._pendingPhotoData,
        };

        try {
          await this.savePhoto(photoRecord);
          this.app.playAudio('check');
          this.app.showToast('✅ Physique check-in saved securely to local vault.', 'success');
          this._pendingPhotoData = null;
          if (this.uploadPreviewEl) {
            this.uploadPreviewEl.style.display = 'none';
            this.uploadPreviewEl.src = '';
          }
          if (this.uploadInput) this.uploadInput.value = '';
          if (this.uploadWeightInput) this.uploadWeightInput.value = '';
          if (this.uploadNoteInput) this.uploadNoteInput.value = '';
          await this.render();
        } catch (err) {
          this.app.showToast('Failed to save photo: ' + err, 'error');
        }
      });
    }

    // Before/After select changes
    if (this.beforeSelect) {
      this.beforeSelect.addEventListener('change', (e) => {
        const selected = this.photos.find((p) => String(p.id) === e.target.value);
        if (selected && this.beforeImg) {
          this.beforeImg.src = selected.dataUrl;
          this.beforeImg.style.display = 'block';
        }
      });
    }

    if (this.afterSelect) {
      this.afterSelect.addEventListener('change', (e) => {
        const selected = this.photos.find((p) => String(p.id) === e.target.value);
        if (selected && this.afterImg) {
          this.afterImg.src = selected.dataUrl;
          this.afterImg.style.display = 'block';
        }
      });
    }

    // Before/After slider drag
    this.initSliderEvents();
  }

  initSliderEvents() {
    if (!this.comparisonWrap || !this.sliderHandle) return;

    const onMove = (clientX) => {
      if (!this.sliderDragging) return;
      const rect = this.comparisonWrap.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(2, Math.min(98, pct));

      if (this.sliderDivider) this.sliderDivider.style.left = `${pct}%`;
      if (this.sliderHandle) this.sliderHandle.style.left = `${pct}%`;
      if (this.beforeImg) {
        this.beforeImg.style.clipPath = `polygon(0 0, ${pct}% 0, ${pct}% 100%, 0 100%)`;
      }
    };

    this.sliderHandle.addEventListener('mousedown', () => { this.sliderDragging = true; });
    this.sliderHandle.addEventListener('touchstart', (e) => { this.sliderDragging = true; e.preventDefault(); }, { passive: false });

    document.addEventListener('mouseup', () => { this.sliderDragging = false; });
    document.addEventListener('touchend', () => { this.sliderDragging = false; });

    document.addEventListener('mousemove', (e) => onMove(e.clientX));
    document.addEventListener('touchmove', (e) => {
      if (this.sliderDragging) onMove(e.touches[0].clientX);
    });
  }

  async render() {
    try {
      this.photos = await this.getAllPhotos();
    } catch (e) {
      this.photos = [];
    }

    this.renderStats();
    this.renderGallery();
    this.renderComparisonSelects();
  }

  renderStats() {
    const count = this.photos.length;
    if (this.statsPhotoCount) this.statsPhotoCount.textContent = count;

    const withWeight = this.photos.filter((p) => p.weight);
    if (withWeight.length > 0) {
      const latest = withWeight[withWeight.length - 1];
      const first = withWeight[0];
      if (this.statsLatestWeight) this.statsLatestWeight.textContent = `${latest.weight} kg`;
      if (this.statsFirstWeight) this.statsFirstWeight.textContent = `${first.weight} kg`;
      if (this.statsWeightDelta) {
        const delta = latest.weight - first.weight;
        const sign = delta > 0 ? '+' : '';
        this.statsWeightDelta.textContent = `${sign}${delta.toFixed(1)} kg`;
        this.statsWeightDelta.style.color = delta <= 0 ? '#39d353' : '#f85149';
      }
    } else {
      if (this.statsLatestWeight) this.statsLatestWeight.textContent = '–';
      if (this.statsFirstWeight) this.statsFirstWeight.textContent = '–';
      if (this.statsWeightDelta) this.statsWeightDelta.textContent = '–';
    }
  }

  renderGallery() {
    if (!this.galleryEl) return;

    if (this.photos.length === 0) {
      this.galleryEl.innerHTML = `
        <div class="physique-empty-state" id="physique-empty-state">
          <div class="physique-empty-icon">📷</div>
          <h4>No check-ins yet</h4>
          <p>Upload your first physique photo to start tracking your visual body composition progress.</p>
        </div>
      `;
      return;
    }

    // Sort newest first
    const sorted = [...this.photos].reverse();

    this.galleryEl.innerHTML = sorted.map((photo) => `
      <div class="physique-photo-card" data-photo-id="${photo.id}">
        <div class="physique-photo-frame">
          <img src="${photo.dataUrl}" alt="Physique check-in ${photo.date}" class="physique-photo-img" loading="lazy" />
          <div class="physique-photo-overlay">
            <button type="button" class="btn-delete-photo" data-delete-photo="${photo.id}" title="Delete photo">&times;</button>
          </div>
        </div>
        <div class="physique-photo-meta">
          <div class="physique-meta-date">${photo.date}</div>
          <div class="physique-meta-row">
            <span class="physique-angle-pill">${this.angleLabel(photo.angle)}</span>
            ${photo.weight ? `<span class="physique-weight-pill">⚖️ ${photo.weight} kg</span>` : ''}
          </div>
          ${photo.note ? `<div class="physique-meta-note">${this.escapeHtml(photo.note)}</div>` : ''}
        </div>
      </div>
    `).join('');

    // Wire delete buttons
    this.galleryEl.querySelectorAll('[data-delete-photo]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        const id = parseInt(e.currentTarget.dataset.deletePhoto, 10);
        try {
          await this.deletePhoto(id);
          this.app.playAudio('reset');
          this.app.showToast('Photo deleted from vault.', 'info');
          await this.render();
        } catch (err) {
          this.app.showToast('Error deleting photo.', 'error');
        }
      });
    });
  }

  renderComparisonSelects() {
    if (!this.beforeSelect || !this.afterSelect) return;

    if (this.photos.length === 0) {
      if (this.sliderSection) this.sliderSection.style.opacity = '0.4';
      return;
    }

    if (this.sliderSection) this.sliderSection.style.opacity = '1';

    const opts = this.photos.map((p) =>
      `<option value="${p.id}">${p.date} – ${this.angleLabel(p.angle)}${p.weight ? ` (${p.weight}kg)` : ''}</option>`
    ).join('');

    this.beforeSelect.innerHTML = opts;
    this.afterSelect.innerHTML = opts;

    // Default: before = oldest, after = newest
    if (this.photos.length >= 1) {
      this.beforeSelect.value = String(this.photos[0].id);
      this.afterSelect.value = String(this.photos[this.photos.length - 1].id);

      if (this.beforeImg) { this.beforeImg.src = this.photos[0].dataUrl; this.beforeImg.style.display = 'block'; }
      if (this.afterImg) { this.afterImg.src = this.photos[this.photos.length - 1].dataUrl; this.afterImg.style.display = 'block'; }

      // Reset clip
      if (this.beforeImg) this.beforeImg.style.clipPath = 'polygon(0 0, 50% 0, 50% 100%, 0 100%)';
      if (this.sliderDivider) this.sliderDivider.style.left = '50%';
      if (this.sliderHandle) this.sliderHandle.style.left = '50%';
    }
  }

  angleLabel(angle) {
    const labels = { front: '🔵 Front', side: '🟡 Side', back: '🔴 Back', other: '⚪ Other' };
    return labels[angle] || angle;
  }

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}


  // --- RANKS & BADGES CONTROLLER ---
  /**
 * Mutthi Police — Ranks & Badges Codex Controller (Page 7)
 * Detailed dossier showcasing all 6 rank tiers, XP economy rules,
 * career service statistics, and full badge showcase with live unlock status.
 */


class RanksController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('view-ranks');
    this.initElements();
    this.bindEvents();
    this.render();
  }

  initElements() {
    this.dossierRankIcon = document.getElementById('dossier-rank-icon');
    this.dossierRankTitle = document.getElementById('dossier-rank-title');
    this.dossierTotalXp = document.getElementById('dossier-total-xp');
    this.dossierProgressBar = document.getElementById('dossier-progress-bar');
    this.dossierNextRankText = document.getElementById('dossier-next-rank-text');
    this.dossierBadgesCount = document.getElementById('dossier-badges-count');
    this.dossierUrgesCount = document.getElementById('dossier-urges-count');

    this.rankLadderContainer = document.getElementById('ranks-ladder-list');
    this.badgesFullGrid = document.getElementById('ranks-badges-full-grid');
  }

  bindEvents() {
    storage.subscribe((event) => {
      if (
        event === 'xp_updated' ||
        event === 'badges_updated' ||
        event === 'habits_updated' ||
        event === 'workout_saved' ||
        event === 'streak_updated' ||
        event === 'nutrition_updated'
      ) {
        if (this.app.currentView === 'ranks') {
          this.render();
        }
      }
    });
  }

  render() {
    // Check & award badges
    storage.checkAndAwardBadges();

    const rankInfo = storage.getCurrentRank();
    const xpData = storage.getXPData();
    const unlockedBadges = storage.getUnlockedBadges();
    const streak = storage.getStreakData();
    const workouts = storage.getAllWorkouts();
    const habits = storage.getAllHabits();

    let totalCheckins = 0;
    Object.values(habits).forEach((day) => {
      Object.values(day).forEach((v) => { if (v === true) totalCheckins++; });
    });

    const { rank, nextRank, totalXP, progressPct } = rankInfo;
    const unlockedCount = Object.keys(unlockedBadges).length;

    // --- 1. Dossier Header Card ---
    if (this.dossierRankIcon) this.dossierRankIcon.textContent = rank.icon;
    if (this.dossierRankTitle) {
      this.dossierRankTitle.textContent = rank.label.toUpperCase();
      this.dossierRankTitle.style.color = rank.color;
    }
    if (this.dossierTotalXp) {
      this.dossierTotalXp.textContent = `${totalXP.toLocaleString()} XP`;
    }
    if (this.dossierProgressBar) {
      this.dossierProgressBar.style.width = `${progressPct}%`;
      this.dossierProgressBar.style.backgroundColor = rank.color;
    }
    if (this.dossierNextRankText) {
      if (nextRank) {
        const remaining = nextRank.minXP - totalXP;
        this.dossierNextRankText.textContent = `${remaining} XP to ${nextRank.icon} ${nextRank.label} (${progressPct}%)`;
      } else {
        this.dossierNextRankText.textContent = `MAX RANK ACHIEVED 👑 (TITAN)`;
      }
    }
    if (this.dossierBadgesCount) {
      this.dossierBadgesCount.textContent = `${unlockedCount} / ${BADGE_DEFS.length}`;
    }
    if (this.dossierUrgesCount) {
      this.dossierUrgesCount.textContent = `${xpData.urgesIntercepted || 0}`;
    }

    // --- 2. Rank Tiers Ladder ---
    if (this.rankLadderContainer) {
      const rankDescriptions = {
        cadet: {
          lore: "Raw recruit breaking free from modern digital sedatives. Resetting dopamine baselines from scratch.",
          requirements: "Start the journey (0 XP). Commit to daily offline tracking.",
        },
        enforcer: {
          lore: "The law of self-control is established. Initial withdrawal passes, discipline replaces impulse.",
          requirements: "Accumulate 200 XP (~7 days of solid habit check-ins).",
        },
        inspector: {
          lore: "Two weeks of unbroken protocol. Mental fog clears; physical vigor and focus surge noticeably.",
          requirements: "Accumulate 600 XP (gym consistency + clean diet + habit execution).",
        },
        cyber_monk: {
          lore: "A month in deep discipline. Impulses lose their power; mind enters sustained flow states.",
          requirements: "Accumulate 1,500 XP (30+ days of unwavering accountability).",
        },
        iron_warden: {
          lore: "Guardian of the iron fortress. Cold showers, strict deficit nutrition, and progressive overload are automatic.",
          requirements: "Accumulate 3,500 XP (60+ days of rigorous discipline).",
        },
        titan: {
          lore: "The pinnacle of Mutthi Police command. Rebuilt identity, unstoppable willpower, unbreakable mind.",
          requirements: "Accumulate 7,500 XP (Day 90+ mastery protocol).",
        },
      };

      this.rankLadderContainer.innerHTML = RPG_RANKS.map((r, idx) => {
        const isCurrent = r.id === rank.id;
        const isAchieved = totalXP >= r.minXP;
        const desc = rankDescriptions[r.id] || { lore: '', requirements: '' };

        return `
          <div class="rank-tier-card ${isCurrent ? 'tier-active' : ''} ${isAchieved ? 'tier-achieved' : 'tier-locked'}">
            <div class="rank-tier-left">
              <div class="rank-tier-icon-wrap" style="border-color: ${r.color};">
                <span class="rank-tier-icon">${r.icon}</span>
              </div>
              <div class="rank-tier-num">TIER 0${idx + 1}</div>
            </div>

            <div class="rank-tier-main">
              <div class="rank-tier-header">
                <div>
                  <h4 class="rank-tier-name" style="color: ${r.color};">${r.label.toUpperCase()}</h4>
                  <span class="rank-tier-xp-range">${r.minXP.toLocaleString()} ${r.maxXP ? '– ' + r.maxXP.toLocaleString() + ' XP' : '+ XP'}</span>
                </div>
                <div class="rank-tier-badge-pill">
                  ${isCurrent ? '<span class="status-pill status-current">★ CURRENT RANK</span>' : isAchieved ? '<span class="status-pill status-achieved">✓ ACHIEVED</span>' : '<span class="status-pill status-locked">🔒 LOCKED</span>'}
                </div>
              </div>

              <p class="rank-tier-lore">${desc.lore}</p>

              <div class="rank-tier-req">
                <strong>Milestone:</strong> ${desc.requirements}
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // --- 3. Badges Showcase (Detailed Grid) ---
    if (this.badgesFullGrid) {
      this.badgesFullGrid.innerHTML = BADGE_DEFS.map((badge) => {
        const unlockInfo = unlockedBadges[badge.id];
        const isUnlocked = !!unlockInfo;
        const dateStr = isUnlocked && unlockInfo.unlockedAt
          ? new Date(unlockInfo.unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : null;

        return `
          <div class="badge-detail-card ${isUnlocked ? 'badge-detail-unlocked' : 'badge-detail-locked'}">
            <div class="badge-detail-top">
              <div class="badge-detail-icon">${badge.icon}</div>
              <div class="badge-detail-status">
                ${isUnlocked ? `<span class="badge-pill-unlocked">✓ UNLOCKED</span>` : `<span class="badge-pill-locked">🔒 LOCKED</span>`}
              </div>
            </div>
            <h4 class="badge-detail-title">${badge.label}</h4>
            <p class="badge-detail-desc">${badge.desc}</p>
            <div class="badge-detail-meta">
              ${isUnlocked && dateStr ? `<span>Earned: <strong>${dateStr}</strong></span>` : `<span>Requirement not yet met</span>`}
            </div>
          </div>
        `;
      }).join('');
    }
  }
}


  // --- GLYPH DEMON INTRO CONTROLLER ---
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

class IntroController {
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


  // --- THROUGH THE BREACH HUB CONTROLLER ---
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


const HUB_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/\\|=+-*#$%&@!?;:~^';
const MATRIX_CHARS = '0123456789010101ABCDEF89427365+-=:;<>';
const DEBRIS_GLYPHS = ['@', '$', 'D', '3', '[', ']', '~', '^', 'X', '<', '\\', '+', '/', '#', '%', '0', '1', '=', '&', ';'];
const CRITTER_FRAMES = [
  ['<≡o≡>', '/[x]\\', '<=o=>'],
  ['-{o}-', '\\[x]/', ':=o=:'],
];

const hubClamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hubRandInt = (n) => Math.floor(Math.random() * n);
const hubRandGlyph = () => HUB_GLYPHS[hubRandInt(HUB_GLYPHS.length)];
const hubRandMatrix = () => MATRIX_CHARS[hubRandInt(MATRIX_CHARS.length)];

const PORTAL_DEFS = [
  {
    id: 'dashboard',
    index: '01',
    title: 'Discipline & Tasks',
    desc: 'Core streak ledger, daily habit checklist, urge defense & live 365-day contribution matrix.',
    linkLabel: 'OPEN DASHBOARD',
    target: 'dashboard',
    slot: 'slot-1',
    // Broad commanding shield-like contour
    shape: { baseSize: 350, ax: 1.08, ay: 0.94, rot: 0.12, lobe1: 4, amp1: 0.13, lobe2: 3, amp2: 0.06 },
  },
  {
    id: 'workout',
    index: '02',
    title: 'Gym Splits',
    desc: '3-day Push, Pull & Shoulders workout logger with week-over-week progressive overload.',
    linkLabel: 'OPEN GYM SPLITS',
    target: 'workout',
    slot: 'slot-2',
    // Wider angular anvil contour
    shape: { baseSize: 326, ax: 1.16, ay: 0.84, rot: -0.22, lobe1: 3, amp1: 0.14, lobe2: 5, amp2: 0.06 },
  },
  {
    id: 'nutrition',
    index: '03',
    title: 'Calorie Tracking',
    desc: 'Precision 1,250–1,400 kcal mess hall food log, protein ledger & one-tap meal presets.',
    linkLabel: 'OPEN MESS HALL',
    target: 'nutrition',
    slot: 'slot-3',
    // Taller asymmetric oval contour
    shape: { baseSize: 316, ax: 0.86, ay: 1.14, rot: 0.38, lobe1: 5, amp1: 0.12, lobe2: 2, amp2: 0.07 },
  },
  {
    id: 'notewall',
    index: '04',
    title: 'Daily Notewall',
    desc: '1–10 daily discipline scoring, war-room execution logs & tactical reflection wall.',
    linkLabel: 'OPEN NOTEWALL',
    target: 'notewall',
    slot: 'slot-4',
    // Diagonal tilted organic breach
    shape: { baseSize: 342, ax: 1.12, ay: 0.88, rot: 0.72, lobe1: 3, amp1: 0.14, lobe2: 4, amp2: 0.06 },
  },
  {
    id: 'analytics',
    index: '05',
    title: 'Discipline Analytics',
    desc: '8-week & 6-month adherence curves, streak velocity & behavioral telemetry.',
    linkLabel: 'OPEN ANALYTICS',
    target: 'analytics',
    slot: 'slot-5',
    // Irregular multi-wave telemetry tear
    shape: { baseSize: 322, ax: 1.06, ay: 0.93, rot: -0.62, lobe1: 5, amp1: 0.14, lobe2: 3, amp2: 0.07 },
  },
  {
    id: 'ranks',
    index: '06',
    title: 'Ranks & Medals',
    desc: 'Progression codex from Cadet to Titan, XP milestones & earned commendation medals.',
    linkLabel: 'OPEN CODEX',
    target: 'ranks',
    slot: 'slot-6',
    // Rotated diamond-crest breach
    shape: { baseSize: 344, ax: 0.92, ay: 1.10, rot: 0.785, lobe1: 4, amp1: 0.15, lobe2: 6, amp2: 0.05 },
  },
];

// Deterministic hash for quantized pixel-block noise
function blockHash(x, y, seed) {
  let n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

// Unique organic radial contour multiplier per portal
function shapeScale(angle, s) {
  const a = angle - s.rot;
  const ellip = 1 / Math.hypot(Math.cos(a) / s.ax, Math.sin(a) / s.ay);
  const harm = 1 + Math.cos(a * s.lobe1 + s.rot) * s.amp1 + Math.sin(a * s.lobe2 - s.rot) * s.amp2;
  return ellip * harm;
}

class HubController {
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

    // Build dense full-on bright green Matrix wall filling every gap
    this.mColW = 15;
    this.mRowH = 16;
    this.mCols = Math.ceil(W / this.mColW) + 1;
    this.mRows = Math.ceil(H / this.mRowH) + 1;
    const totalCells = this.mCols * this.mRows;
    this.mChars = new Array(totalCells);
    this.mBaseAlpha = new Float32Array(totalCells);
    for (let i = 0; i < totalCells; i++) {
      this.mChars[i] = hubRandMatrix();
      this.mBaseAlpha[i] = 0.22 + Math.random() * 0.18;
    }
    this.mStreams = [];
    for (let c = 0; c < this.mCols; c++) {
      this.mStreams.push({
        y: Math.random() * this.mRows,
        speed: 0.14 + Math.random() * 0.24,
        tail: 10 + hubRandInt(14),
        active: true,
      });
    }

    // Give each portal its own unique size around ~318–348px (scaled on narrow screens)
    const scaleFactor = W < 540 ? Math.min((W - 36) / 348, 0.92) : (W < 1200 ? 0.94 : 1);
    this.portals.forEach((p) => {
      const portalSize = Math.round(p.def.shape.baseSize * scaleFactor);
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
    this.drawFrame(Math.max(0, now - this.t0));
    this.raf = requestAnimationFrame(this.loop);
  }

  drawFrame(t) {
    this.drawVoid(t);
    for (let i = 0; i < this.portals.length; i++) {
      this.drawPortal(this.portals[i], t);
    }
  }

  // ----------------------------------------- MATRIX WALL + 3D PARALLAX VOID --
  drawVoid(t) {
    const { voidCtx: ctx, W, H, mouse, scrollY } = this;
    ctx.clearRect(0, 0, W, H);

    const mx = mouse.active ? (mouse.x - W * 0.5) : 0;
    const my = mouse.active ? (mouse.y - H * 0.5) : 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 0. Full-on bright green living Matrix wall filling every inch of space
    if (this.mChars && this.mStreams) {
      const { mCols, mRows, mColW, mRowH, mChars, mBaseAlpha, mStreams } = this;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      const scrollShift = (scrollY * 0.22) % mRowH;

      // Advance matrix rain streams & rapidly mutate numbers across the entire screen
      if (!this.reduced) {
        for (let c = 0; c < mCols; c++) {
          const st = mStreams[c];
          st.y += st.speed;
          const hr = Math.floor(st.y);
          if (hr >= 0 && hr < mRows) {
            mChars[hr * mCols + c] = hubRandMatrix();
          }
          if (st.y - st.tail > mRows) {
            st.y = -hubRandInt(6);
            st.speed = 0.14 + Math.random() * 0.24;
            st.tail = 10 + hubRandInt(14);
          }
        }
        // Fast continuous number/hex scrambling across the wall (~3.5% of cells every frame)
        const swaps = Math.max(24, Math.floor(mChars.length * 0.035));
        for (let k = 0; k < swaps; k++) {
          mChars[hubRandInt(mChars.length)] = hubRandMatrix();
        }
      }

      for (let c = 0; c < mCols; c++) {
        const st = mStreams[c];
        const x = c * mColW + mColW * 0.5;
        const headRow = Math.floor(st.y);

        for (let r = 0; r < mRows; r++) {
          const y = r * mRowH + mRowH * 0.5 - scrollShift;
          if (y < -mRowH || y > H + mRowH) continue;

          const idx = r * mCols + c;
          let alpha = mBaseAlpha[idx];
          let isHead = false;

          // Bright neon green Matrix rain stream illumination
          const distBehindHead = headRow - r;
          if (distBehindHead === 0) {
            alpha = 0.96;
            isHead = true;
          } else if (distBehindHead === 1) {
            alpha = 0.82;
          } else if (distBehindHead > 1 && distBehindHead <= st.tail) {
            const tailRatio = 1 - distBehindHead / st.tail;
            alpha = Math.max(alpha, 0.28 + tailRatio * 0.54);
          }

          // Electric mouse-reactive spotlight & scramble wave
          if (mouse.active) {
            const md = Math.hypot(x - mouse.x, y - mouse.y);
            if (md < 185) {
              const boost = (1 - md / 185) * 0.55;
              alpha = Math.min(1, alpha + boost);
              if (boost > 0.36) isHead = true;
              if (!this.reduced && Math.random() < boost * 0.45) {
                mChars[idx] = hubRandMatrix();
              }
            }
          }

          ctx.fillStyle = isHead
            ? `rgba(214, 255, 224, ${alpha.toFixed(3)})`
            : `rgba(57, 211, 83, ${alpha.toFixed(3)})`;
          ctx.fillText(mChars[idx], x, y);
        }
      }
    }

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

      const fontSize = Math.round(11 + p.z * 24);
      const alpha = (0.08 + p.z * 0.36).toFixed(3);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);
      ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(57, 211, 83, ${alpha})`;
      ctx.fillText(p.char, 0, 0);
      ctx.restore();
    }

    // 2. Autonomous ASCII Critters scuttling across the dark void
    const legFrame = Math.floor(Math.max(0, t) / 150) % 2;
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
      ctx.fillStyle = 'rgba(130, 255, 155, 0.78)';
      ctx.fillText(CRITTER_FRAMES[legFrame][c.kind], 0, 0);
      ctx.restore();
    }
  }

  // ------------------------------------------------ PIXEL-MASKED PORTAL --
  drawPortal(portal, t) {
    const { ctx, size: S, previewCanvas, ringGlyphs, seed } = portal;
    const shape = portal.def.shape;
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
    const openRadius = 0.42 + h * 0.14 + fallBoost * 0.65;

    ctx.clearRect(0, 0, S, S);

    // Soft dark cutout scrim (no circular ring) so each portal's unique organic tear stands out cleanly
    const aura = ctx.createRadialGradient(cx, cy, half * 0.12, cx, cy, half * 0.94);
    aura.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    aura.addColorStop(0.58, 'rgba(0, 0, 0, 0.72)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, S, S);

    // LAYER 1: Quantized 10px Pixel-Block Mask shaped uniquely per portal
    const tile = 10;
    const previewSize = 220;
    const offset = (S - previewSize) / 2;
    const pulseTime = Math.floor(t / 180);

    for (let y = offset; y < offset + previewSize; y += tile) {
      for (let x = offset; x < offset + previewSize; x += tile) {
        const dx = (x + tile * 0.5 - cx) / half;
        const dy = (y + tile * 0.5 - cy) / half;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const localOpen = openRadius * shapeScale(ang, shape);

        const gx = Math.floor(x / tile);
        const gy = Math.floor(y / tile);
        const staticNoise = (blockHash(gx, gy, seed) - 0.5) * 0.21;
        const liveFlicker = (blockHash(gx, gy, seed + pulseTime * 0.13) - 0.5) * 0.055;

        if (dist + staticNoise + liveFlicker < localOpen) {
          const sx = x - offset;
          const sy = y - offset;
          ctx.drawImage(previewCanvas, sx, sy, tile, tile, x, y, tile, tile);

          // Occasional hot pixel edge highlight right along the jagged tear
          if (dist + staticNoise > localOpen - 0.055) {
            ctx.fillStyle = `rgba(57, 211, 83, ${(0.20 + h * 0.24).toFixed(3)})`;
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }
    }

    // LAYER 2: Dense Radial ASCII Event Horizon hugging each portal's unique contour
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const scrambleRate = h > 0.1 ? 0.08 : 0.015;
    for (let i = 0; i < ringGlyphs.length; i++) {
      const g = ringGlyphs[i];
      if (!this.reduced && Math.random() < scrambleRate) {
        g.char = hubRandGlyph();
      }

      const contour = shapeScale(g.angle, shape);
      const localOpen = openRadius * contour;

      // Expand halo outward on hover / fall along the portal's unique silhouette
      const baseR = g.radius * contour;
      const dynR = baseR + h * 0.075 + fallBoost * 0.45 + Math.sin(t * 0.002 + g.phase) * 0.012;
      const distFromRim = dynR - localOpen;
      const maxOuter = Math.min(0.98, 0.96 * contour);

      // Skip glyphs deep inside the open breach core (keep slight edge overlap for torn-code feel)
      if (distFromRim < -0.045) continue;
      if (dynR > maxOuter) continue;

      const x = cx + Math.cos(g.angle) * dynR * half;
      const y = cy + Math.sin(g.angle) * dynR * half;

      // Radial brightness falloff: hottest right at the jagged rim, decaying to black
      const rimGlow = hubClamp(1 - Math.abs(distFromRim) / 0.14, 0, 1);
      const outerFade = hubClamp(1 - (dynR - localOpen) / Math.max(0.15, maxOuter - localOpen), 0, 1);
      const alpha = hubClamp(outerFade * (0.30 + rimGlow * 0.70) * (1 + h * 0.28), 0.06, 1);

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


  // --- MAIN APP CONTROLLER ---
  /**
 * ApexTracker - Main Application Controller
 * Manages routing, audio feedback, confetti engine, toasts, modals, and PWA registration.
 */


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
    this.controllers.intro = new IntroController(this);
    this.controllers.hub = new HubController(this);

    // Nav buttons
    const navButtons = document.querySelectorAll('[data-nav-target]');
    navButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const targetView = e.currentTarget.dataset.navTarget;
        this.navigateTo(targetView);
      });
    });

    // Intro ENTER button is wired inside IntroController (glyph demon + CRT exit).

    const validViews = ['intro', 'hub', 'dashboard', 'workout', 'notewall', 'analytics', 'nutrition', 'physique', 'ranks'];

    // Check URL hash if present
    const hash = window.location.hash.replace('#', '');
    if (validViews.includes(hash)) {
      this.navigateTo(hash);
    } else {
      this.navigateTo('intro');
    }

    window.addEventListener('popstate', () => {
      const currentHash = window.location.hash.replace('#', '') || 'hub';
      if (validViews.includes(currentHash)) {
        this.navigateTo(currentHash, false);
      }
    });
  }

  navigateTo(viewName, pushState = true) {
    if (!['intro', 'hub', 'dashboard', 'workout', 'notewall', 'analytics', 'nutrition', 'physique', 'ranks'].includes(viewName)) return;

    // Leaving the intro or hub: halt their canvas render loops.
    if (viewName !== 'intro') this.controllers.intro?.stop();
    if (viewName !== 'hub') this.controllers.hub?.stop();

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
        this.controllers.intro.enter();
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


})();
