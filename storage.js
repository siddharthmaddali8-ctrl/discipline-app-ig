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
export const RPG_RANKS = [
  { id: 'cadet',      label: 'Cadet',       minXP: 0,    maxXP: 200,  color: '#8b949e', icon: '🪖',  days: 0 },
  { id: 'enforcer',   label: 'Enforcer',    minXP: 200,  maxXP: 600,  color: '#58a6ff', icon: '🔵',  days: 7 },
  { id: 'inspector',  label: 'Inspector',   minXP: 600,  maxXP: 1500, color: '#d29922', icon: '⭐',  days: 14 },
  { id: 'cyber_monk', label: 'Cyber Monk',  minXP: 1500, maxXP: 3500, color: '#a371f7', icon: '🧘',  days: 30 },
  { id: 'iron_warden',label: 'Iron Warden', minXP: 3500, maxXP: 7500, color: '#39d353', icon: '🛡️', days: 60 },
  { id: 'titan',      label: 'Titan',       minXP: 7500, maxXP: null, color: '#ff7b7b', icon: '👑',  days: 90 },
];

// Badge Definitions
export const BADGE_DEFS = [
  { id: 'iron_fortress',    label: 'Iron Fortress',     icon: '🛡️', desc: '7 consecutive days unbroken streak.' },
  { id: 'century_club',     label: 'Century Club',      icon: '💯', desc: '100 cumulative habit check-ins.' },
  { id: 'clean_fuel_master',label: 'Clean Fuel Master', icon: '🥗', desc: '5 consecutive days 100% clean food.' },
  { id: 'urge_destroyer',   label: 'Urge Destroyer',    icon: '🚨', desc: 'Successfully intercept 3 urges.' },
  { id: 'overload_pioneer', label: 'Overload Pioneer',  icon: '🏋️', desc: 'Log 10 completed gym sessions.' },
  { id: 'titan_protocol',   label: 'Titan Protocol',    icon: '👑', desc: 'Reach Day 90 without breaking streak.' },
  { id: 'week_perfect',     label: 'Perfect Week',      icon: '⚡', desc: '7/7 habits completed in a single week.' },
];

// Default Nutrition & Calorie Presets (Staple Foods)
export const DEFAULT_FOOD_PRESETS = [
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
export const CORE_HABITS = [
  { id: 'gooning', label: 'Days without gooning', icon: 'shield', syncStreak: true },
  { id: 'gym', label: 'Did I go to gym or not?', icon: 'dumbbell', syncWorkout: true },
  { id: 'jog', label: 'Did I go for a jog?', icon: 'activity' },
  { id: 'neck_abs', label: 'Did I do my neck & ab exercise?', icon: 'target' },
  { id: 'diet', label: 'Did I eat what was required?', icon: 'utensils' },
  { id: 'study', label: 'Did I study for test?', icon: 'book-open' },
];

// Pre-populated 3-Day Workout Split
export const WORKOUT_SPLITS = {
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

export class StorageService {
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

export const storage = new StorageService();
