/**
 * Mutthi Police — Ranks & Badges Codex Controller (Page 7)
 * Detailed dossier showcasing all 6 rank tiers, XP economy rules,
 * career service statistics, and full badge showcase with live unlock status.
 */

import { storage, RPG_RANKS, BADGE_DEFS } from './storage.js';

export class RanksController {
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
