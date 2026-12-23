const prog = {
  bestYears: [[0,0,0],[0,0,0],[0,0,0]],
  bestNations: [["","",""],["","",""],["","",""]],
  unlocked: {},
  tracker: {},
  load() {
    try {
      const r = JSON.parse(localStorage.getItem("wwgame_records_v3") || "null");
      if (r && Array.isArray(r.bestYears)) { this.bestYears = r.bestYears; this.bestNations = r.bestNations; }
      const a = JSON.parse(localStorage.getItem("wwgame_ach_v3") || "null");
      if (a && typeof a === "object") this.unlocked = a;
    } catch {}
  },
  save() {
    localStorage.setItem("wwgame_records_v3", JSON.stringify({ bestYears: this.bestYears, bestNations: this.bestNations }));
    localStorage.setItem("wwgame_ach_v3", JSON.stringify(this.unlocked));
  },
  resetForNewMatch() {
    this.tracker = {
      warAttackStreakYears: 0, switchedOffAttack: false,
      posGdpStreakYears: 0, hadNegGdp: false, flippedGdp: false,
      everRuin90: false, ruin90Year: -1,
      rescueDangerYear: -1, rescuedNearCollapse: false,
      nukeStockStreakYears: 0, lastHighNukeYear: -9999,
      highNukeUses: 0, doomsdayUses: 0, usedAnyNuke: false,
      warsParticipated: 0, hadWarInRun: false, brokeAggressiveRecord: false
    };
  },
  unlockedCount() { return Object.keys(this.unlocked).length; },
  unlock(id, c) {
    if (this.unlocked[id]) return;
    const def = ACH_DEFS.find(x => x.id === id);
    if (!def) return;
    this.unlocked[id] = { year: c.year, nation: c.name };
    this.save();
    showToast(`[${TIER_LABEL[def.tier]}] ${def.title}`, def.desc, TIER_COLOR[def.tier]);
    document.getElementById("menu-ach-title").textContent = `[3] DANH SÁCH THÀNH TỰU (${this.unlockedCount()} / ${ACH_DEFS.length})`;
  },
  onStanceChanged(oldSt, newSt) {
    if (oldSt === STANCE_ATTACK && newSt !== STANCE_ATTACK) {
      this.tracker.warAttackStreakYears = 0;
      this.tracker.switchedOffAttack = true;
    } else if (newSt === STANCE_ATTACK && this.tracker.switchedOffAttack) {
      this.tracker.warAttackStreakYears = 0;
    }
  },
  onRescueUsed(c) {
    this.unlock("rescue_1", c);
    if (c.redAlertActive) {
      this.tracker.rescuedNearCollapse = true;
      this.tracker.rescueDangerYear = c.year;
    }
  },
  onNuclearLaunched(c, tier) {
    this.tracker.usedAnyNuke = true;
    if (tier >= 3) { this.tracker.highNukeUses++; this.tracker.lastHighNukeYear = c.year; }
    if (tier === 4) this.tracker.doomsdayUses++;
  },
  onYearTick(c) {
    const tr = this.tracker;
    if (c.activeEnemies.length > 0) tr.hadWarInRun = true;
    if (c.activeEnemies.length === 0 && tr.hadWarInRun) {
      tr.warsParticipated++; tr.hadWarInRun = false; this.unlock("war_1", c);
    }
    if (c.stance === STANCE_ATTACK && !tr.switchedOffAttack) tr.warAttackStreakYears++;
    else tr.warAttackStreakYears = 0;

    if (c.gdp < 0) { tr.hadNegGdp = true; tr.posGdpStreakYears = 0; }
    else { tr.posGdpStreakYears++; if (tr.hadNegGdp) tr.flippedGdp = true; }

    if (c.countryRuin >= 0.90 && !tr.everRuin90) { tr.everRuin90 = true; tr.ruin90Year = c.year; }
    if (c.nuclearPower >= 200000) tr.nukeStockStreakYears++; else tr.nukeStockStreakYears = 0;

    if (c.year >= 10) this.unlock("step_10", c);
    if (c.year >= 25) this.unlock("step_25", c);
    if (c.year >= 50) this.unlock("step_50", c);
    if (c.year > 250) this.unlock("surv_250", c);
    if (c.year >= 500) this.unlock("myth_500", c);

    if (c.popTier === POP_SMALL && c.year >= 25) this.unlock("low_25", c);
    if (c.popTier === POP_LARGE && c.year >= 35) this.unlock("high_35", c);

    if (tr.flippedGdp) this.unlock("gdp_flip", c);
    if (tr.posGdpStreakYears >= 15) this.unlock("gdp_15", c);

    if (c.personality === PERS_AGGRESSIVE && c.year >= 30 && c.milPower > 0) this.unlock("war_30", c);
    if (c.countryRuin >= 0.80) this.unlock("ruin_80", c);
    if (tr.rescuedNearCollapse && (c.year - tr.rescueDangerYear) >= 10) this.unlock("res_10y", c);
    if (c.year >= 30 && !tr.usedAnyNuke) this.unlock("peace_30", c);
    if (tr.nukeStockStreakYears >= 10) this.unlock("nuke_10", c);
    if (tr.highNukeUses >= 1 && (c.year - tr.lastHighNukeYear) >= 5) this.unlock("nuke_5y", c);
    if (tr.everRuin90 && tr.ruin90Year >= 0 && (c.year - tr.ruin90Year) >= 40) this.unlock("ruin90_40", c);
    if (c.stance === STANCE_ATTACK && !tr.switchedOffAttack && tr.warAttackStreakYears >= 75) this.unlock("war_75", c);

    if (c.gdp >= 500000000 && c.year >= 100 && c.population > c.initialPopulation) this.unlock("myth_100", c);
    if (c.population >= 1000000000) this.unlock("myth_pop1b", c);
    if (c.gdp >= 1000000000) this.unlock("myth_gdp1b", c);
    if (tr.doomsdayUses >= 3) this.unlock("myth_doom3", c);
    if (c.year >= 300 && c.population >= 300000000 && c.gdp >= 300000000) this.unlock("myth_imm", c);
  },
  recordAndCheckEnd(c) {
    const s = clamp(c.personality, 0, 2), t = clamp(c.popTier, 0, 2);
    const hadAnyBefore = this.bestYears.some(row => row.some(v => v > 0));
    if (c.year > this.bestYears[s][t]) {
      this.bestYears[s][t] = c.year;
      this.bestNations[s][t] = c.name;
      c.achievedNewRecord = true;
      if (s === PERS_AGGRESSIVE) this.tracker.brokeAggressiveRecord = true;
      this.save();
    }
    const full9 = this.bestYears.every(row => row.every(v => v > 0));
    if (c.year > 0 && (!hadAnyBefore || this.tracker.brokeAggressiveRecord)) this.unlock("first_rec", c);
    if (this.tracker.brokeAggressiveRecord) this.unlock("war_rec", c);
    if (full9) this.unlock("map_9_9", c);
    if (c.countryRuin >= 1.0) this.unlock("ruin_100", c);
    if (c.gdp < 0 && c.milPower <= 0) this.unlock("broke_0", c);
    if (c.rewardCivCount + c.repairCountryCount + c.callPopCount + c.haltDecayCount >= 1) this.unlock("rescue_1", c);
    if (this.tracker.warsParticipated >= 1 || c.activeEnemies.length > 0) this.unlock("war_1", c);
  }
};
