# 🛡️ मुट्ठी POLICE — Discipline & Progression Engine

**Mutthi Police** is a clean, developer-grade discipline and workout tracking Progressive Web App (PWA). Built with GitHub Dark (Primer) design principles, featuring a bilingual brand identity inspired by Gully Labs (`मुट्ठी / POLICE`).

Built with GitHub's exact dark canvas palette (`#0d1117` / `#161b22`), crisp borders (`#30363d`), authentic GitHub contribution greens (`#0e4429`, `#006d32`, `#26a641`, `#39d353`), and developer-first issue task list ergonomics.

---

## 🚀 Quick Start

ApexTracker is built with zero external build dependencies. It works immediately out of the box:

### Option 1: Direct File Open
Simply double-click `index.html` in your file explorer to open it in Chrome, Edge, Brave, or Safari.

### Option 2: High-Performance Local Server
Run the included Python server to enable full PWA service worker caching and offline installation:

```bash
python server.py
```
This automatically launches [http://localhost:8080](http://localhost:8080) and pre-configures CORS and MIME types for ES modules.

---

## 📱 Page-by-Page Feature Tour

### 1. Home Dashboard (`Page 1`)
- **Top Bar & Dynamic Motivation**: Real-time date display and dynamic motivational metric calculated from today's execution percentage.
- **High-Impact Streak Tile**:
  - **"Days Without Gooning"** large glowing streak number with rank badge (*Day Zero*, *Iron Spark*, *Disciplined*, *Mind Shield*, *Apex Warrior*, *Cyber Monk*, *Transcendent Titan*).
  - Prominent **Reset Counter** button guarded by a cyber-styled modal with confirmation prompt.
- **6 Core Daily Habits Checklist**:
  1. `Days without gooning` (auto-synced with the top streak counter)
  2. `Did I go to gym or not?` (auto-checked when you save a gym workout session)
  3. `Did I go for a jog?`
  4. `Did I do my neck & ab exercise?`
  5. `Did I eat what was required?`
  6. `Did I study for test?`
  - Instant toggle persistence and celebratory confetti upon conquering all 6.
- **GitHub-Style 365-Day Activity Heatmap**:
  - 52-week horizontal grid showing 365 days of protocol consistency.
  - 4 illumination tiers: 0 (dark slate), 1–3 (forest green), 4–5 (emerald green), 6/6 (glowing neon apex green).
  - Floating interactive tooltip displaying exact date, completion fraction, and full list of checked and missed habits.

### 2. Gym Workout Log & Progression (`Page 2`)
- **3-Day Split Navigation**:
  - **Day 1**: Chest & Triceps (Bench Press, Chest Press, Chest Flies, Tricep Pushdowns, Overhead Raises)
  - **Day 2**: Back & Biceps (Lat Pulldowns, Rows, Lat Pullovers, Bicep Barbell Curls, Hammer Curls)
  - **Day 3**: Shoulder & Forearms (Shoulder Press, Shoulder Extensions, Cable Pulls, Face Hugs, Forearm Curls)
- **Multi-Set Logging**:
  - Enter **Weight** and **Reps** for each set.
  - Dynamic `+ ADD SET` and remove set buttons.
  - Interactive check button per set to mark completed sets as you train.
- **Week-over-Week (WoW) Comparison**:
  - Displays a **Previous Week** badge next to each exercise (e.g. `Prev: 80 kg × 8 reps`).
  - Real-time progression micro-indicators:
    - `▲ +5.0 kg (+6.2%) OVERLOAD` in bright neon green
    - `▼ -2.5 kg` in crimson red
    - `▬ MATCHED PREVIOUS` in neutral cyan
- **Save Workout Session**:
  - Calculates total session tonnage/volume and set count.
  - Auto-marks Habit #2 (`Did I go to gym or not?`) for today.
- **Past Sessions Modal**:
  - Inspect historical workout dates, total volume, and top working sets.

### 3. Daily Notewall & Scores (`Page 3`)
- **Markdown Journal**:
  - Clean writing canvas with instant **Write** vs **Preview** tabs.
  - Supports Markdown headings (`#`, `##`, `###`), bold (`**`), italics (`*`), blockquotes (`>`), lists (`-`), task checkboxes (`- [x]`), and inline code (`code`).
  - Quick tag insertion chips (`#Discipline`, `#PR`, `#CleanDiet`, `#ExamPrep`, `#Reflections`).
- **3 Key Performance Sliders (1–10 Ratings)**:
  - **Happiness Score (1–10)** with qualitative mood indicator (*Low Energy* to *Peak Bliss*).
  - **Productiveness Score (1–10)** with focus level indicator (*Sluggish* to *Relentless Machine*).
  - **Gym Efficiency Score (1–10)** with workout intensity descriptor (*Maintenance* to *God Mode*).
- **Chronological History Log**:
  - Searchable list of past journal reflections.
  - Displays habit completion snapshot and 3 score pills.
  - Click "Open in Editor" to review or update past entries.

---

## 🛠️ Data Management & Offline PWA

- **Storage Engine**: Built on reactive `localStorage` with JSON serialization.
- **Export Backup**: Click the settings icon in the top right -> `EXPORT JSON` to download `ApexTracker-backup-[date].json`.
- **Import Backup**: Restore existing backups via `IMPORT JSON`.
- **60-Day Sample Data Generator**: Click `SEED SAMPLE` in Settings to immediately populate 60 days of realistic historical heatmap cells, workout progression gains, and past journal reflections!
- **PWA Installation**: Fully offline-capable with `manifest.json` and `sw.js` cache-first architecture. Installable to Windows desktop, Android, and iOS homescreens.
- **Keyboard Shortcuts**:
  - Press `1` for Home Dashboard
  - Press `2` for Gym Workout
  - Press `3` for Daily Notewall
