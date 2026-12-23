let selectedStyle = PERS_BALANCED;
let selectedPopTier = POP_MEDIUM;
let country = null;
let worldRivals = [];
let paused = false;
let timeScale = 1;
let investPage = 1;
let showAdvancedStats = true;
let selectedNukeRivalIdx = 0;
let selectedNukeTier = 1;

function createGen(minA, maxA, yrs) {
  return {
    name: GENERAL_NAMES[randInt(0, GENERAL_NAMES.length - 1)],
    bonusPower: 0.09 + randInt(0, 16) / 100,
    age: randInt(minA, maxA),
    yearsActive: yrs,
    trait: randInt(0, 3),
    role: randInt(1, 100) <= 65 ? ROLE_FRONT : ROLE_ADMIN
  };
}

function startMatch(style, tier) {
  selectedStyle = style;
  selectedPopTier = tier;
  const exact = [], byTier = [], byStyle = [];
  WORLD_NATION_SEED.forEach((s, i) => {
    const t = classifyTier(s.pop);
    if (s.p === style && t === tier) exact.push(i);
    if (t === tier) byTier.push(i);
    if (s.p === style) byStyle.push(i);
  });
  const pool = exact.length ? exact : (byTier.length ? byTier : (byStyle.length ? byStyle : [randInt(0, WORLD_NATION_SEED.length - 1)]));
  const seed = WORLD_NATION_SEED[pool[randInt(0, pool.length - 1)]];

  let targetPop = seed.pop * (randInt(82, 118) / 100);
  if (tier === POP_SMALL) targetPop = clamp(targetPop, 450000, 29200000);
  else if (tier === POP_MEDIUM) targetPop = clamp(targetPop, 31000000, 148000000);
  else targetPop = Math.max(152000000, targetPop);

  const allies = ["Viet Nam", "Nhat Ban", "Duc", "Ba Lan", "Han Quoc", "Canada"];
  let ally = allies[randInt(0, allies.length - 1)];
  if (ally === seed.name) ally = "Thuy Si";

  country = {
    name: seed.name, tagLine: seed.tag, personality: style, popTier: tier,
    population: targetPop, initialPopulation: targetPop,
    gdp: seed.gdp * (randInt(85, 125) / 100),
    milPower: seed.mil * (randInt(85, 125) / 100),
    nuclearPower: seed.nuke,
    civilianRatio: style === 0 ? 0.78 : (style === 2 ? 0.70 : 0.75),
    deployRatePerSec: style === 0 ? 0.20 : (style === 2 ? 0.30 : 0.24),
    stateIntakeRatio: style === 0 ? 0.84 : (style === 2 ? 0.76 : 0.80),
    empRate: style === 0 ? 0.75 : (style === 2 ? 0.68 : 0.72),
    crimeRate: style === 0 ? 0.028 : (style === 2 ? 0.050 : 0.035),
    taxEvasionRate: style === 0 ? 0.04 : (style === 2 ? 0.065 : 0.048),
    generalChance: style === 0 ? 0.25 : (style === 2 ? 0.28 : 0.24),
    conscriptExitRate: style === 0 ? 0.19 : (style === 2 ? 0.22 : 0.20),
    baseWarChance: style === 0 ? 0.48 : (style === 2 ? 0.74 : 0.58),
    marketVolatility: 1.0,
    intellect: style === 0 ? 46 : (style === 2 ? 42 : 44),
    govRatio: style === 0 ? 0.40 : (style === 2 ? 0.46 : 0.38),
    betrayalChance: style === 0 ? 0.05 : (style === 2 ? 0.08 : 0.058),
    protestLevel: 0.08, countryRuin: 0.06, peaceBacklash: 0.0, falloutYears: 0.0,
    rewardCivCount:0, repairCountryCount:0, callPopCount:0, haltDecayCount:0,
    rewardCivCooldown:0, repairCountryCooldown:0, callPopCooldown:0, haltDecayCooldown:0, haltDecayTimer:0,
    airDefenseLv: style === 1 ? 1 : 2, launcherLv: style === 2 ? 2 : 1, waterwayLv: style === 2 ? 1 : 2,
    aviationLv: style === 2 ? 2 : 1, groundDefenseLv: style === 1 ? 1 : 2, diplomacyLv: style === 2 ? 1 : 2,
    factoryLv: style === 2 ? 1 : 2, residentialLv: style === 0 ? 2 : 1, militaryCampLv: style === 2 ? 2 : 1,
    counterIntelLv:0, econSecurityLv:0, academyLv:0, nukeInvestCount:0,
    day:1, month:1, year:1, dayTimer:0, yearTimer:0, midEventTimer:0,
    gdpMultTemp:1, taxLossMultTemp:1,
    intelNote: "Tinh bao: Dung hat nhan se khien cac nuoc yeu hoa binh phan ung du doi!",
    redAlertActive:false, redAlertReason:"", collapseReason:"", achievedNewRecord:false,
    policy: style === 0 ? POLICY_WELFARE : (style === 2 ? POLICY_WAR_TAX : POLICY_BALANCED),
    allyName: ally,
    activeEnemies: [], focusedEnemyIdx: 0, warYears: 0,
    stance: style === 0 ? STANCE_DEFENSE : (style === 2 ? STANCE_ATTACK : STANCE_BALANCED),
    unlockedNuclearByWar:false, nuclearActive:false, nuclearActiveTimer:0,
    activeNukeTierName:"", lastNukedTargetName:"", nukeTempBonusPower:0,
    underEnemyNukeThreat:false, nukedByEnemyName:"",
    mobilizedPrisoners:false, usedEmergencyLoan:false, lastGdpPerSec:0, prisonersCount:0,
    generals: [createGen(36, 48, 1)], logs: [], history: []
  };
  country.prisonersCount = country.population * country.civilianRatio * country.crimeRate * 0.55;
  addLog(`Boc tham quoc gia ${country.name} [${PERS_NAMES[style]} | Dan ${TIER_NAMES[tier]}] | Minh: ${ally}.`, "#38bdf8");
  country.history.push({ pop: country.population, gdp: country.gdp, mil: country.milPower });

  const indices = WORLD_NATION_SEED.map((_, i) => i).filter(i => WORLD_NATION_SEED[i].name !== country.name);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  worldRivals = indices.slice(0, 16).map(i => {
    const s = WORLD_NATION_SEED[i];
    return {
      name: s.name, tagLine: s.tag, personality: s.p,
      population: s.pop * 0.96, gdp: s.gdp * 1.08,
      milPower: Math.max(s.mil * 1.08, country.milPower * (0.75 + randInt(0, 45) / 100)),
      nuclearPower: s.nuke * 1.04
    };
  });

  prog.resetForNewMatch();
  paused = false; timeScale = 1; investPage = 1; selectedNukeRivalIdx = 0; selectedNukeTier = 1;
  document.getElementById("btn-pause").textContent = "Tạm dừng [P]";
  document.getElementById("btn-speed").textContent = "Tốc độ: x1 [T]";
  document.getElementById("sl-civ").value = Math.round(country.civilianRatio * 100);
  document.getElementById("sl-dep").value = Math.round(country.deployRatePerSec * 100);
  document.getElementById("sl-int").value = Math.round(country.stateIntakeRatio * 100);
  showScreen("screen-play");
  renderPlayUI();
}

function addLog(msg, color = "#f1f5f9") {
  const p = `N${String(country.day).padStart(2,"0")}/T${String(country.month).padStart(2,"0")}/Nam ${country.year}: `;
  country.logs.push({ text: p + msg, color });
  if (country.logs.length > 7) country.logs.shift();
}

function getGenMult(c) {
  let m = 1;
  for (const g of c.generals) m += g.bonusPower * (g.role === ROLE_FRONT ? 1.15 : 0.90);
  return m;
}
function getIntelMult(c) { return 1 + Math.min(4, c.intellect / 160); }
function getInfraCombat(c) { return 1 + c.airDefenseLv*0.06 + c.launcherLv*0.09 + c.aviationLv*0.08 + c.groundDefenseLv*0.07; }
function getInfraEcon(c) { return 1 + c.waterwayLv*0.08 + c.factoryLv*0.09 + c.residentialLv*0.05; }
function getTotalCombat(c) {
  return (c.milPower + c.nukeTempBonusPower) * getGenMult(c) * getIntelMult(c) * getInfraCombat(c) * Math.max(0.2, 1 - c.countryRuin*0.7);
}
function getTotalEnemyPow(c) { return c.activeEnemies.reduce((a, e) => a + e.milPower, 0); }
function upgCost(c, base, lv) { return Math.round((base * (1 + lv*0.45) * (1 + c.year*0.04) * c.marketVolatility) / 1000) * 1000; }

function strikeTargetWithNuclear(rivalIdx, tier) {
  const c = country;
  const reqs = [0, 25000, 80000, 180000, 350000];
  const names = ["", "HAT NHAN NHO", "HAT NHAN TAM TRUNG", "HAT NHAN CO LON", "TAN THE NHAN TAO"];
  const ruinAdd = [0, 0.08, 0.15, 0.25, 0.42];
  const protAdd = [0, 0.15, 0.24, 0.36, 0.52];
  const milLoss = [0, 0.10, 0.18, 0.28, 0.42];
  const gdpDrop = [0, 170000, 320000, 540000, 900000];
  const dmgMult = [0, 2.2, 3.4, 5.2, 8.5];
  const backlash = [0, 0.14, 0.24, 0.38, 0.60];
  if (tier < 1 || tier > 4 || c.nuclearPower < reqs[tier] || !worldRivals[rivalIdx]) return;

  const target = worldRivals[rivalIdx];
  c.nuclearActive = true; c.nuclearActiveTimer = 12;
  c.activeNukeTierName = names[tier]; c.lastNukedTargetName = target.name;
  c.underEnemyNukeThreat = false;
  if (tier >= 3) c.falloutYears = Math.max(c.falloutYears, tier === 4 ? 4 : 2);

  const strikePower = reqs[tier] * dmgMult[tier] * (1 + c.launcherLv * 0.12);
  c.nukeTempBonusPower = strikePower;
  c.nuclearPower = Math.max(0, c.nuclearPower - reqs[tier] * 0.7);
  c.gdp -= gdpDrop[tier];
  c.protestLevel = Math.min(1, c.protestLevel + protAdd[tier]);
  c.countryRuin = Math.min(1, c.countryRuin + ruinAdd[tier]);
  c.peaceBacklash = Math.min(1.2, c.peaceBacklash + backlash[tier]);
  c.milPower = Math.max(0, c.milPower * (1 - milLoss[tier]));

  target.milPower = Math.max(0, target.milPower - strikePower * 1.45);
  target.population *= (tier === 4 ? 0.55 : (tier === 3 ? 0.72 : 0.86));
  const ae = c.activeEnemies.find(e => e.name === target.name);
  if (ae) ae.milPower = target.milPower;
  else { c.activeEnemies.push({ ...target }); if (c.warYears === 0) c.warYears = 1; }

  if (tier >= 3 && c.generals.length && randInt(1, 100) <= 45) {
    addLog(`Tuong ${c.generals.pop().name} thiet mang trong bao lua hat nhan!`, "#f87171");
  }
  addLog(`PHONG [${c.activeNukeTierName}] vao ${target.name}! Chong HN tang!`, "#c084fc");
  prog.onNuclearLaunched(c, tier);

  const extraAttackers = tier >= 3 ? 2 : 1;
  for (let k = 0; k < extraAttackers && c.activeEnemies.length < 4; k++) {
    const peacemaker = { ...worldRivals[randInt(0, worldRivals.length - 1)] };
    if (peacemaker.name === target.name) continue;
    if (!c.activeEnemies.some(cur => cur.name === peacemaker.name)) {
      peacemaker.milPower = Math.max(peacemaker.milPower, c.milPower * 0.95);
      c.activeEnemies.push(peacemaker);
      addLog(`LIEN MINH CHONG HAT NHAN: ${peacemaker.name} tuyen chien!`, "#fb923c");
    }
  }

  if (target.nuclearPower >= 80000 && randInt(1, 100) <= 55) {
    const shield = Math.max(0.45, 1 - c.airDefenseLv * 0.06);
    c.population = Math.max(50000, c.population - c.population * 0.07 * shield);
    c.milPower = Math.max(0, c.milPower * (1 - 0.24 * shield));
    c.gdp -= 350000 * shield;
    c.countryRuin = Math.min(1, c.countryRuin + 0.15 * shield);
    c.underEnemyNukeThreat = true; c.nukedByEnemyName = target.name;
    addLog(`TRA DUA HAT NHAN: ${target.name} danh hat nhan vao ${c.name}!`, "#f87171");
  }
}

function handleDefeat() {
  const c = country;
  const lostGdp = Math.max(350000, Math.abs(c.gdp) * 0.45 + 300000);
  const lostPop = c.population * (0.08 + randInt(0, 6) / 100);
  c.gdp -= lostGdp; c.milPower = 0; c.population = Math.max(50000, c.population - lostPop);
  c.civilianRatio = 0.90; c.countryRuin = Math.min(1, c.countryRuin + 0.14); c.protestLevel = Math.min(1, c.protestLevel + 0.18);
  if (c.generals.length) addLog(`THUA TRAN! Mat ${fmt(lostGdp)} GDP, dan -${fmt(lostPop)}, Tuong ${c.generals.pop().name} tu tran!`, "#f87171");
  else addLog(`THUA TRAN! Mat ${fmt(lostGdp)} GDP, dan -${fmt(lostPop)}!`, "#f87171");
  c.activeEnemies = []; c.focusedEnemyIdx = 0; c.warYears = 0; c.mobilizedPrisoners = false;
}

function triggerEvent() {
  const c = country, roll = randInt(1, 100);
  if (roll <= 16) {
    c.gdpMultTemp = 1.45; c.marketVolatility = Math.max(0.75, c.marketVolatility - 0.12); c.intellect += 4.5;
    c.intelNote = "Bung no cong nghe & giao thuong: GDP +45%, gia nang cap giam!";
    addLog("Bien co tot: Bung no giao thuong, GDP +45%, Tri tue +4.5.", "#6eeb9b");
  } else if (roll <= 32) {
    c.marketVolatility = Math.min(2.2, c.marketVolatility + 0.25); c.taxLossMultTemp = 1.55; c.protestLevel = Math.min(1, c.protestLevel + 0.08);
    c.intelNote = "Sieu lam phat & dinh cong: Gia nang cap tang vot, that thoat thue +55%!";
    addLog("Bien co xau: Sieu lam phat & dinh cong! Gia nang cap tang manh.", "#fb923c");
  } else if (roll <= 46) {
    const dead = c.population * (0.015 + randInt(0, 15) / 1000);
    c.population = Math.max(50000, c.population - dead); c.countryRuin = Math.min(1, c.countryRuin + 0.05);
    addLog(`Thien tai & dich benh! Dan chet ${fmt(dead)}, do nat +5%.`, "#fb923c");
  } else if (roll <= 60) {
    const loss = Math.max(10, c.intellect * 0.28);
    c.intellect = Math.max(5, c.intellect - loss); c.crimeRate = Math.min(0.18, c.crimeRate + 0.012);
    addLog(`Am muu dao chinh & bao loan! Tri tue tut -${fmt(loss)}.`, "#f87171");
  } else if (roll <= 85) {
    const maxF = (c.peaceBacklash >= 0.25 || c.stance === STANCE_ATTACK) ? 4 : 3;
    if (c.activeEnemies.length < maxF && worldRivals.length) {
      const foe = { ...worldRivals[randInt(0, worldRivals.length - 1)] };
      if (!c.activeEnemies.some(e => e.name === foe.name)) {
        foe.milPower = Math.max(foe.milPower, c.milPower * (0.85 + c.year * 0.04));
        c.activeEnemies.push(foe);
        if (c.warYears === 0) c.warYears = 1;
        if (c.activeEnemies.length >= 2 && randInt(1, 100) <= 50) {
          const aid = 120000 + c.diplomacyLv * 35000;
          c.gdp += aid;
          addLog(`Dong minh ${c.allyName} vien tro +${fmt(aid)} GDP!`, "#38bdf8");
        }
        addLog(`BAO DONG: ${foe.name} tuyen chien! Suc dich: ${fmt(foe.milPower)}`, "#f87171");
      }
    }
  } else {
    if (c.activeEnemies.length > 0) {
      let struck = false;
      for (const e of c.activeEnemies) {
        const chance = Math.min(80, 35 + c.peaceBacklash * 45);
        if (e.nuclearPower >= 80000 && randInt(1, 100) <= chance) {
          c.underEnemyNukeThreat = true; c.nukedByEnemyName = e.name;
          const shield = Math.max(0.45, 1 - c.airDefenseLv * 0.06);
          c.population = Math.max(50000, c.population - c.population * 0.06 * shield);
          c.milPower = Math.max(0, c.milPower * (1 - 0.22 * shield));
          c.gdp -= 320000 * shield;
          c.countryRuin = Math.min(1, c.countryRuin + 0.14 * shield);
          addLog(`KHAN CAP: ${e.name} TAN CONG HAT NHAN vao ${c.name}!`, "#f87171");
          struck = true; break;
        }
      }
      if (!struck) { c.intellect += 5; addLog("Dot pha khoa hoc quan su! Tri tue +5.0.", "#6eeb9b"); }
    } else {
      c.intellect += 5;
      addLog("Dot pha khoa hoc quan su! Tri tue +5.0.", "#6eeb9b");
    }
  }
}

function checkCollapse() {
  const c = country;
  const floorPop = c.initialPopulation * 0.18;
  const nearPop = c.population <= floorPop * 1.25;
  const nearRuin = c.countryRuin >= 0.78;
  const nearEcon = c.gdp <= -2200000;
  c.redAlertActive = nearPop || nearRuin || nearEcon;
  c.redAlertReason = nearPop ? `Dan so ${fmt(c.population)} sap cham nguong 18% (${fmt(floorPop)})!`
                   : nearRuin ? `Do nat dat ${(c.countryRuin*100).toFixed(0)}% - Sap cham nguong sup do 100%!`
                   : nearEcon ? `Tham hut kinh te nang (GDP ${fmt(c.gdp)} / nguong -4.00M)!` : "";

  let collapsed = false;
  if (c.population <= floorPop) { c.collapseReason = `Can dan: Dan so ${fmt(c.population)} <= nguong 18% (${fmt(floorPop)})`; collapsed = true; }
  else if (c.countryRuin >= 1.0) { c.collapseReason = "Do nat quoc gia dat 100% - Ha tang & xa hoi sup do"; collapsed = true; }
  else if (c.gdp <= -4000000) { c.collapseReason = `Kinh te pha san: GDP ${fmt(c.gdp)} <= -4.00M`; collapsed = true; }

  if (collapsed) {
    prog.recordAndCheckEnd(c);
    renderSummary();
    showScreen("screen-summary");
    return true;
  }
  return false;
}

function processYearEnd() {
  const c = country;
  let civ = c.population * c.civilianRatio;
  let mil = c.population * (1 - c.civilianRatio);

  let hasIronShield = false, loyalCount = 0;
  for (const g of c.generals) {
    if (g.trait === 0 && c.stance === STANCE_DEFENSE) hasIronShield = true;
    if (g.trait === 3) loyalCount++;
  }
  const defShield = Math.max(0.35, 1 - (c.airDefenseLv + c.groundDefenseLv) * 0.035 - (hasIronShield ? 0.12 : 0));
  const conscripts = mil * 0.45;
  const returnedCiv = conscripts * (c.conscriptExitRate * 0.65);
  const lostInService = conscripts * (c.conscriptExitRate * 0.35) * defShield;
  c.population = Math.max(50000, c.population - lostInService);
  civ += returnedCiv;
  mil = Math.max(0, mil - returnedCiv - lostInService);
  c.milPower = Math.max(0, c.milPower * (1 - 0.08 * (1 - c.civilianRatio)));

  if (c.falloutYears > 0) {
    c.falloutYears = Math.max(0, c.falloutYears - 1);
    c.countryRuin = Math.min(1, c.countryRuin + 0.04);
    addLog("Du chan bui phong xa lam do nat tang +4%.", "#c084fc");
  }

  for (let i = c.generals.length - 1; i >= 0; i--) {
    c.generals[i].age++; c.generals[i].yearsActive++;
    let death = c.generals[i].age >= 65 ? 18 + (c.generals[i].age - 65) * 6 : 0;
    if (c.activeEnemies.length > 0) death += (c.stance === STANCE_ATTACK ? 10 : 4);
    if (randInt(1, 100) <= death) {
      addLog(`Tuong ${c.generals[i].name} (${c.generals[i].age} tuoi) da qua doi / nghi huu!`, "#fb923c");
      c.generals.splice(i, 1);
    } else if (randInt(1, 100) <= 22) {
      c.generals[i].bonusPower = Math.min(0.45, c.generals[i].bonusPower + 0.03);
      addLog(`Tuong ${c.generals[i].name} lap cong (+3% hieu suat)!`, "#facc15");
    }
  }

  const genCh = Math.min(0.88, c.generalChance + c.militaryCampLv*0.03 + c.academyLv*0.05);
  if (mil > 50000 && Math.random() < genCh) {
    const g = createGen(32, 46, 0);
    c.generals.push(g);
    addLog(`Tuong moi ${g.name} [${TRAIT_NAMES[g.trait]} | ${g.role===ROLE_FRONT?"Mat Tran":"Noi Tri"}] (+${Math.round(g.bonusPower*100)}%)!`, "#facc15");
  }

  c.govRatio = clamp(0.15 + c.stateIntakeRatio*0.45 + (1 - c.civilianRatio)*0.25, 0.15, 0.95);
  const intelGain = (5 + c.stateIntakeRatio*8.5 + c.factoryLv*0.9 + (c.policy===POLICY_WELFARE?4:0))
                  * (c.gdp > 0 ? 1.15 : 0.75) * Math.max(0.25, 1 - c.countryRuin*0.65);
  c.intellect += intelGain;

  const effBetray = Math.max(0.01, c.betrayalChance + Math.max(0, (c.govRatio-0.5)*0.28)
                  + c.protestLevel*0.1 - c.diplomacyLv*0.005 - c.counterIntelLv*0.015 - loyalCount*0.01);
  if (Math.random() < effBetray) {
    const drop = Math.max(18, c.intellect * 0.48);
    c.intellect = Math.max(5, c.intellect - drop);
    addLog(`BI PHAN BOI! Tri tue tut -${fmt(drop)}!`, "#f87171");
  }

  c.marketVolatility = clamp(c.marketVolatility + randInt(-10, 18)/100, 0.8, 2.4);
  c.peaceBacklash = Math.max(0, c.peaceBacklash - 0.06);

  const naturalDeath = c.population * (0.0085 + c.crimeRate*0.08 + c.countryRuin*0.02);
  const birthGain = (c.gdp>0 && !c.activeEnemies.length && c.countryRuin<0.65)
                  ? c.population*(0.0115 + c.residentialLv*0.0022) : c.population*0.005;
  const emigLoss = (!c.activeEnemies.length && c.gdp>0) ? 0 : c.population*(0.008 + c.countryRuin*0.025);
  const netPop = birthGain - naturalDeath - emigLoss;
  c.population = Math.max(50000, c.population + netPop);
  civ = Math.max(0, civ + netPop * c.civilianRatio);

  const warChance = clamp(c.baseWarChance + c.year*0.025 + (c.stance===STANCE_ATTACK?0.25:(c.stance===STANCE_DEFENSE?-0.10:0.05))
                    + c.peaceBacklash*0.45 - c.diplomacyLv*0.025, 0.15, 0.98);
  const maxSimWars = (c.stance===STANCE_ATTACK || c.peaceBacklash>=0.25) ? 4 : 2;
  if (c.activeEnemies.length < maxSimWars && randInt(1, 100) <= Math.round(warChance * 100) && worldRivals.length) {
    const foe = { ...worldRivals[randInt(0, worldRivals.length - 1)] };
    if (!c.activeEnemies.some(e => e.name === foe.name)) {
      foe.milPower = Math.max(foe.milPower * (1 + c.year*0.07), c.milPower * (0.90 + randInt(0,45)/100));
      c.activeEnemies.push(foe);
      if (c.warYears === 0) c.warYears = 1;
      addLog(`CHIEN TRANH MOI voi ${foe.name}! Suc dich: ${fmt(foe.milPower)}`, "#f87171");
    }
  }

  if (c.activeEnemies.length > 0) {
    c.warYears++;
    const totalEnemyPow = getTotalEnemyPow(c);
    const ourPow = getTotalCombat(c);
    if (ourPow >= totalEnemyPow) {
      const loot = c.activeEnemies.reduce((a, e) => a + e.gdp*0.45, 0);
      const surplus = clamp((ourPow - totalEnemyPow) / Math.max(1, ourPow), 0.1, 0.9);
      c.milPower *= surplus; c.gdp += loot;
      addLog(`DAI THANG ${c.activeEnemies.map(e=>e.name).join(" + ")}! Thu +${fmt(loot)} GDP!`, "#6eeb9b");
      c.activeEnemies = []; c.focusedEnemyIdx = 0; c.warYears = 0; c.mobilizedPrisoners = false;
    } else {
      c.activeEnemies.forEach(e => e.milPower += e.milPower * (c.stance===STANCE_DEFENSE ? 0.10 : 0.18));
      if (c.warYears >= 2 && !c.unlockedNuclearByWar) {
        c.unlockedNuclearByWar = true; c.nuclearPower += 45000;
        addLog("Chien tranh sa lay! Tang +45K suc manh hat nhan!", "#c084fc");
      }
      if (totalEnemyPow > ourPow * 2.4 || c.warYears >= 4) handleDefeat();
      else {
        const loss = mil * 0.12 * defShield;
        c.population = Math.max(50000, c.population - loss);
        c.milPower *= 0.72;
        addLog(`Giao tranh giang co nam ${c.warYears}.`, "#fb923c");
      }
    }
  }

  c.civilianRatio = clamp(civ / Math.max(1, c.population), 0.05, 0.95);
  c.yearTimer = 0; c.midEventTimer = 0; c.gdpMultTemp = 1; c.taxLossMultTemp = 1;
  c.history.push({ pop: c.population, gdp: c.gdp, mil: c.milPower });
  if (c.history.length > 50) c.history.shift();

  const s = c.personality, t = c.popTier;
  if (c.year > prog.bestYears[s][t]) { prog.bestYears[s][t] = c.year; prog.bestNations[s][t] = c.name; prog.save(); }
  if (checkCollapse()) return;

  c.year++;
  if (c.year > prog.bestYears[s][t]) { prog.bestYears[s][t] = c.year; prog.bestNations[s][t] = c.name; prog.save(); }
  prog.onYearTick(c);
}

function tickSimulation(rawDt) {
  if (!country) return;
  const c = country;
  c.rewardCivCooldown = Math.max(0, c.rewardCivCooldown - rawDt);
  c.repairCountryCooldown = Math.max(0, c.repairCountryCooldown - rawDt);
  c.callPopCooldown = Math.max(0, c.callPopCooldown - rawDt);
  c.haltDecayCooldown = Math.max(0, c.haltDecayCooldown - rawDt);
  c.haltDecayTimer = Math.max(0, c.haltDecayTimer - rawDt);
  if (paused) return;

  const dt = rawDt * timeScale;
  const civ = c.population * c.civilianRatio;
  const mil = c.population * (1 - c.civilianRatio);
  const workCiv = civ * c.empRate;
  const crim = civ * c.crimeRate;
  c.prisonersCount = crim * 0.55;
  c.govRatio = clamp(0.15 + c.stateIntakeRatio*0.45 + (1-c.civilianRatio)*0.25, 0.15, 0.95);

  c.dayTimer += 6 * dt;
  c.yearTimer = Math.min(60, c.yearTimer + dt);
  c.midEventTimer += dt;
  while (c.dayTimer >= 1 && activeScreen === "screen-play") {
    c.dayTimer -= 1; c.day++;
    if (c.day > 30) { c.day = 1; c.month++; if (c.month > 12) { c.month = 1; processYearEnd(); break; } }
  }
  if (activeScreen === "screen-play" && c.midEventTimer >= 12) { c.midEventTimer = 0; triggerEvent(); }
  if (activeScreen !== "screen-play") return;

  const decayMult = c.haltDecayTimer > 0 ? 0.20 : 1.0;
  c.population = Math.max(50000, c.population - c.population * (0.00022 + c.countryRuin*0.00065 + c.protestLevel*0.00035) * decayMult * dt);

  if (c.nuclearActive) {
    c.nuclearActiveTimer -= dt;
    const ruinSp = c.activeNukeTierName.includes("TAN THE") ? 0.028 : 0.012;
    c.countryRuin = Math.min(1, c.countryRuin + ruinSp * dt);
    c.protestLevel = Math.min(1, c.protestLevel + 0.028 * dt);
    c.gdp -= 26000 * dt;
    c.population = Math.max(50000, c.population - c.population * 0.004 * dt);
    if (c.nuclearActiveTimer <= 0) {
      c.nuclearActive = false; c.nukeTempBonusPower = 0; c.nuclearPower *= 0.40;
      addLog(`Ket thuc [${c.activeNukeTierName}] vao ${c.lastNukedTargetName}!`, "#c084fc");
      c.activeNukeTierName = "";
    }
  } else {
    c.protestLevel = Math.max(0.02, c.protestLevel - (c.policy===POLICY_WELFARE ? 0.0065 : 0.003) * dt);
  }

  if (c.protestLevel >= 0.78) {
    c.countryRuin = Math.min(1, c.countryRuin + 0.005 * dt);
    c.gdp -= 12000 * dt;
  }

  let warEconGenBonus = 1.0;
  for (const g of c.generals) if (g.trait === 2 && c.activeEnemies.length > 0) warEconGenBonus += 0.12;
  const pEcon = c.policy === POLICY_WAR_TAX ? 1.30 : (c.policy === POLICY_WELFARE ? 0.92 : 1.0);
  const pLoss = c.policy === POLICY_WAR_TAX ? 1.25 : (c.policy === POLICY_WELFARE ? 0.85 : 1.0);
  const ruinPen = Math.max(0.20, 1 - c.countryRuin * 0.70);
  const outsideFactor = 1 + (1 - c.stateIntakeRatio) * 0.35;

  const gain = workCiv * 0.00032 * (0.75 + c.stateIntakeRatio*0.35) * c.gdpMultTemp * getInfraEcon(c) * ruinPen * warEconGenBonus * pEcon;
  const loss = (crim * 0.00045 + workCiv * c.taxEvasionRate * 0.00022 * outsideFactor) * c.taxLossMultTemp * (1 + c.protestLevel*0.60) * pLoss;
  c.lastGdpPerSec = gain - loss;
  c.gdp += c.lastGdpPerSec * dt;

  const milGain = mil * 0.00048 * getGenMult(c) * getIntelMult(c) * (0.6 + c.deployRatePerSec*1.4) * (1 + c.militaryCampLv*0.07) * ruinPen;
  const milDecay = c.milPower * (0.0035 + c.countryRuin*0.006 + (c.gdp<0 ? 0.008 : 0));
  c.milPower = Math.max(0, c.milPower + (milGain - milDecay) * dt);

  let adminIntelBonus = 0;
  for (const g of c.generals) if (g.role === ROLE_ADMIN) adminIntelBonus += 0.04;
  c.intellect += ((0.07 + adminIntelBonus) * c.stateIntakeRatio * ruinPen) * dt;

  if (c.activeEnemies.length > 0) {
    const fIdx = clamp(c.focusedEnemyIdx, 0, c.activeEnemies.length - 1);
    let blitzMult = 1.0;
    for (const g of c.generals) if (g.trait === 1 && c.stance === STANCE_ATTACK) blitzMult += 0.15;
    const sAtk = c.stance === STANCE_ATTACK ? 1.65 : (c.stance === STANCE_DEFENSE ? 0.60 : 1.0);
    let dps = c.milPower * c.deployRatePerSec * 0.42 * getGenMult(c) * getIntelMult(c) * getInfraCombat(c) * sAtk * blitzMult;
    if (c.nuclearActive) dps += c.nukeTempBonusPower * 0.18;
    c.activeEnemies[fIdx].milPower = Math.max(0, c.activeEnemies[fIdx].milPower - dps * dt);

    const enemyGrowth = Math.max(0.002, (c.stance === STANCE_DEFENSE ? 0.003 : 0.0075) - c.diplomacyLv * 0.0005);
    c.activeEnemies.forEach(e => e.milPower += (e.milPower * enemyGrowth + 8000) * dt);

    const defShield = Math.max(0.35, 1 - (c.airDefenseLv + c.groundDefenseLv) * 0.035);
    const stanceLossMult = c.stance === STANCE_DEFENSE ? 0.40 : (c.stance === STANCE_ATTACK ? 1.60 : 1.0);
    const enemyCountFactor = 1 + (c.activeEnemies.length - 1) * 0.45;
    const attr = mil * c.deployRatePerSec * 0.0022 * defShield * stanceLossMult * enemyCountFactor * dt;
    c.population = Math.max(50000, c.population - attr);
    c.milPower = Math.max(0, c.milPower - attr * 0.45 * stanceLossMult);

    if (c.stance === STANCE_DEFENSE && c.warYears >= 2 && !c.unlockedNuclearByWar && randInt(1, 1000) <= 8) {
      c.unlockedNuclearByWar = true; c.nuclearPower += 60000;
      addLog("Keo dai phong thu! Phat trien thanh cong +60K suc manh hat nhan!", "#c084fc");
    }

    if (c.activeEnemies[fIdx].milPower <= 5000) {
      const loot = c.activeEnemies[fIdx].gdp * 0.45, name = c.activeEnemies[fIdx].name;
      c.gdp += loot; c.activeEnemies.splice(fIdx, 1); c.focusedEnemyIdx = 0;
      addLog(`HA GUC ${name}! Cuop +${fmt(loot)} GDP!`, "#6eeb9b");
      if (!c.activeEnemies.length) { c.warYears = 0; c.mobilizedPrisoners = false; }
    } else if (c.milPower <= 5000) {
      handleDefeat();
    }
  }

  const s = c.personality, t = c.popTier;
  if (c.year > prog.bestYears[s][t]) { prog.bestYears[s][t] = c.year; prog.bestNations[s][t] = c.name; }
  checkCollapse();
}
