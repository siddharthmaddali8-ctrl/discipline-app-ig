"""
Script to create a universal bundle.js without ES module import/export
so it runs flawlessly on both file:// (direct double-click) and http:// (server).
"""

with open("storage.js", "r", encoding="utf-8") as f:
    storage_code = f.read()

with open("dashboard.js", "r", encoding="utf-8") as f:
    dashboard_code = f.read()

with open("workout.js", "r", encoding="utf-8") as f:
    workout_code = f.read()

with open("notewall.js", "r", encoding="utf-8") as f:
    notewall_code = f.read()

with open("analytics.js", "r", encoding="utf-8") as f:
    analytics_code = f.read()

with open("nutrition.js", "r", encoding="utf-8") as f:
    nutrition_code = f.read()

with open("emergency.js", "r", encoding="utf-8") as f:
    emergency_code = f.read()

with open("physique.js", "r", encoding="utf-8") as f:
    physique_code = f.read()

with open("ranks.js", "r", encoding="utf-8") as f:
    ranks_code = f.read()

with open("intro.js", "r", encoding="utf-8") as f:
    intro_code = f.read()

with open("hub.js", "r", encoding="utf-8") as f:
    hub_code = f.read()

with open("app.js", "r", encoding="utf-8") as f:
    app_code = f.read()

# Strip export and import statements
def clean_code(code):
    lines = []
    for line in code.split("\n"):
        stripped = line.strip()
        if stripped.startswith("import ") and "from" in stripped:
            continue
        # Replace export const, export class, export function
        if stripped.startswith("export const "):
            line = line.replace("export const ", "const ")
        elif stripped.startswith("export class "):
            line = line.replace("export class ", "class ")
        elif stripped.startswith("export function "):
            line = line.replace("export function ", "function ")
        elif stripped.startswith("export default "):
            line = line.replace("export default ", "")
        lines.append(line)
    return "\n".join(lines)

clean_storage = clean_code(storage_code)
clean_dashboard = clean_code(dashboard_code)
clean_workout = clean_code(workout_code)
clean_notewall = clean_code(notewall_code)
clean_analytics = clean_code(analytics_code)
clean_nutrition = clean_code(nutrition_code)
clean_emergency = clean_code(emergency_code)
clean_physique = clean_code(physique_code)
clean_ranks = clean_code(ranks_code)
clean_intro = clean_code(intro_code)
clean_hub = clean_code(hub_code)
clean_app = clean_code(app_code)

bundle_content = f"""/**
 * मुट्ठी POLICE — Universal Self-Contained Bundle
 * Zero-build, runs instantly in any browser via direct file:// double click
 * and via http:// server with full offline PWA support.
 */
(function() {{
  'use strict';

  // --- STORAGE SERVICE ---
  {clean_storage}

  // Expose storage & constants globally
  window.ApexStorage = storage;
  window.CORE_HABITS = CORE_HABITS;
  window.WORKOUT_SPLITS = WORKOUT_SPLITS;
  window.DEFAULT_FOOD_PRESETS = DEFAULT_FOOD_PRESETS;
  window.RPG_RANKS = RPG_RANKS;
  window.BADGE_DEFS = BADGE_DEFS;

  // --- DASHBOARD CONTROLLER ---
  {clean_dashboard}

  // --- WORKOUT CONTROLLER ---
  {clean_workout}

  // --- NOTEWALL CONTROLLER ---
  {clean_notewall}

  // --- ANALYTICS CONTROLLER ---
  {clean_analytics}

  // --- NUTRITION CONTROLLER ---
  {clean_nutrition}

  // --- EMERGENCY CONTROLLER ---
  {clean_emergency}

  // --- PHYSIQUE CONTROLLER ---
  {clean_physique}

  // --- RANKS & BADGES CONTROLLER ---
  {clean_ranks}

  // --- GLYPH DEMON INTRO CONTROLLER ---
  {clean_intro}

  // --- THROUGH THE BREACH HUB CONTROLLER ---
  {clean_hub}

  // --- MAIN APP CONTROLLER ---
  {clean_app}

}})();
"""

with open("bundle.js", "w", encoding="utf-8") as f:
    f.write(bundle_content)

print(f"Created bundle.js ({len(bundle_content)} bytes)")
