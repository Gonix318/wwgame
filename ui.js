let toastTimeout = null;
function showToast(title, desc, color) {
  const el = document.getElementById("toast");
  const t = document.getElementById("toast-title");
  t.textContent = title; t.style.color = color || "#facc15";
  document.getElementById("toast-desc").textContent = desc;
  el.style.borderColor = color || "#facc15";
  el.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove("show"), 4000);
}

function showScreen(id) {
  activeScreen = id;
  document.querySelectorAll(".screen").forEach(el => el.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "screen-main") {
    document.getElementById("menu-ach-title").textContent = `[3] DANH SÁCH THÀNH TỰU (${prog.unlockedCount()} / ${ACH_DEFS.length})`;
  }
}

function pickStyle(st) {
  selectedStyle = st;
  document.getElementById("pop-select-title").textContent = `BƯỚC 2/2: CHỌN SỐ LƯỢNG DÂN (Phong cách: ${PERS_NAMES[st]})`;
  showScreen("screen-pop");
}

function onSliders() {
  if (!country) return;
  country.civilianRatio = clamp(+document.getElementById("sl-civ").value / 100, 0.05, 0.95);
  country.deployRatePerSec = clamp(+document.getElementById("sl-dep").value / 100, 0.01, 1.0);
  country.stateIntakeRatio = clamp(+document.getElementById("sl-int").value / 100, 0.10, 1.0);
}
function togglePause() { paused = !paused; document.getElementById("btn-pause").textContent = paused ? "Tiếp tục [P]" : "Tạm dừng [P]"; }
function cycleSpeed() { timeScale = timeScale < 1.5 ? 2 : (timeScale < 3 ? 5 : 1); document.getElementById("btn-speed").textContent = `Tốc độ: x${timeScale} [T]`; }
function skipYear() { if (country && activeScreen === "screen-play") processYearEnd(); }
function setInvestPage(p) {
  investPage = p;
  document.getElementById("btn-p1").className = p === 1 ? "btn btn-gold" : "btn";
  document.getElementById("btn-p2").className = p === 2 ? "btn btn-gold" : "btn";
  renderUpgrades();
}
function toggleStats() {
  showAdvancedStats = !showAdvancedStats;
  document.getElementById("btn-toggle-stat").textContent = showAdvancedStats ? "Chuyển: Cơ Bản" : "Chuyển: Nâng Cao";
}
function cyclePolicy() {
  country.policy = (country.policy + 1) % 3;
  addLog(`Chinh sach: ${POLICY_NAMES[country.policy]}.`, country.policy === 1 ? "#facc15" : "#38bdf8");
}
function cycleStance() {
  const old = country.stance;
  country.stance = old === STANCE_DEFENSE ? STANCE_BALANCED : (old === STANCE_BALANCED ? STANCE_ATTACK : STANCE_DEFENSE);
  prog.onStanceChanged(old, country.stance);
  addLog(`Trang thai: ${country.stance===1?"PHONG THU":(country.stance===2?"HIEU CHIEN":"CAN BANG")}.`, "#fb923c");
}

function doRewardCiv() {
  const cost = upgCost(country, 120000, country.rewardCivCount);
  if (country.rewardCivCooldown > 0 || country.gdp < cost) return;
  country.gdp -= cost; country.rewardCivCount++; country.rewardCivCooldown = 2;
  const b = country.initialPopulation * 0.035;
  country.population += b; country.protestLevel = Math.max(0, country.protestLevel - 0.18);
  addLog(`Thuong dan (-${fmt(cost)}): +${fmt(b)} dan & giam phan doi 18%!`, "#6eeb9b");
  prog.onRescueUsed(country);
}
function doRepairLand() {
  const cost = upgCost(country, 150000, country.repairCountryCount);
  if (country.repairCountryCooldown > 0 || country.gdp < cost) return;
  country.gdp -= cost; country.repairCountryCount++; country.repairCountryCooldown = 2;
  country.countryRuin = Math.max(0, country.countryRuin - 0.24);
  addLog(`Sua nuoc (-${fmt(cost)}): Do nat giam -24%!`, "#38bdf8");
  prog.onRescueUsed(country);
}
function doCallPop() {
  const cost = upgCost(country, 165000, country.callPopCount);
  if (country.callPopCooldown > 0 || country.gdp < cost) return;
  country.gdp -= cost; country.callPopCount++; country.callPopCooldown = 3;
  const b = Math.max(150000, country.initialPopulation * 0.075);
  country.population += b; country.haltDecayTimer = Math.max(country.haltDecayTimer, 8);
  addLog(`Moi goi dan (-${fmt(cost)}): +${fmt(b)} dan & ham mat dan 8s!`, "#facc15");
  prog.onRescueUsed(country);
}
function doHaltDecay() {
  const cost = upgCost(country, 110000, country.haltDecayCount);
  if (country.haltDecayCooldown > 0 || country.gdp < cost) return;
  country.gdp -= cost; country.haltDecayCount++; country.haltDecayCooldown = 4;
  country.haltDecayTimer = 14;
  addLog(`Ham mat dan (-${fmt(cost)}): Giam 80% mat dan trong 14s!`, "#38bdf8");
  prog.onRescueUsed(country);
}
function doInvestNuke() {
  const cost = upgCost(country, 220000, country.nukeInvestCount);
  if (country.gdp < cost) return;
  country.gdp -= cost; country.nukeInvestCount++; country.nuclearPower += 50000;
  country.countryRuin = Math.min(1, country.countryRuin + 0.04);
  country.protestLevel = Math.min(1, country.protestLevel + 0.035);
  addLog(`Dau tu Hat nhan (-${fmt(cost)}): +50K hat nhan.`, "#c084fc");
}
function doDraft() {
  if (!country.activeEnemies.length || country.mobilizedPrisoners) return;
  country.mobilizedPrisoners = true;
  const d = Math.max(10000, country.prisonersCount * 0.65);
  country.population = Math.max(50000, country.population - d);
  country.milPower += d * 2.2;
  country.crimeRate = Math.min(0.18, country.crimeRate + 0.015);
  addLog(`Dong vien tu nhan! +${fmt(d * 2.2)} quan luc.`, "#fb923c");
}
function doLoan() {
  if (country.usedEmergencyLoan || country.gdp >= 150000) return;
  country.usedEmergencyLoan = true; country.gdp += 850000;
  country.taxEvasionRate = Math.min(0.22, country.taxEvasionRate + 0.025);
  country.countryRuin = Math.min(1, country.countryRuin + 0.05);
  addLog("Vay tai thiet (+850K GDP), tang that thoat & do nat.", "#facc15");
}
function doTruce() {
  const cost = Math.round((180000 * (1 + country.warYears * 0.25) / (1 + country.diplomacyLv * 0.12)) / 1000) * 1000;
  if (!country.activeEnemies.length || country.gdp < cost) return;
  const idx = clamp(country.focusedEnemyIdx, 0, country.activeEnemies.length - 1);
  const name = country.activeEnemies[idx].name;
  country.gdp -= cost; country.activeEnemies.splice(idx, 1); country.focusedEnemyIdx = 0;
  if (!country.activeEnemies.length) { country.warYears = 0; country.mobilizedPrisoners = false; }
  addLog(`Dam phan ngung ban voi ${name} (-${fmt(cost)} GDP).`, "#38bdf8");
}

function getUpgradeList() {
  const c = country;
  if (investPage === 1) return [
    {id:0,label:`+Phong khong (Lv.${c.airDefenseLv})`,cost:upgCost(c,140000,c.airDefenseLv),hint:"Tang phong thu (+6%/lv) & chan ten lua/hat nhan"},
    {id:1,label:`+Be phong (Lv.${c.launcherLv})`,cost:upgCost(c,160000,c.launcherLv),hint:"Tang hoa luc (+9%/lv) & gay sat thuong muc tieu"},
    {id:2,label:`+Duong thuy (Lv.${c.waterwayLv})`,cost:upgCost(c,150000,c.waterwayLv),hint:"Tang kinh te (+8%/lv) & tang viec lam"},
    {id:3,label:`+Hang khong (Lv.${c.aviationLv})`,cost:upgCost(c,180000,c.aviationLv),hint:"Tang sat thuong (+8%/lv) & +85K quan luc ngay"},
    {id:4,label:`+Phong thu bo (Lv.${c.groundDefenseLv})`,cost:upgCost(c,140000,c.groundDefenseLv),hint:"Tang phong thu (+7%/lv) & giam thuong vong linh"},
    {id:5,label:`+Ngoai giao (Lv.${c.diplomacyLv})`,cost:upgCost(c,130000,c.diplomacyLv),hint:"Giam chien tranh, giam phan boi & re ngung ban"}
  ];
  return [
    {id:6,label:`+Nha may (Lv.${c.factoryLv})`,cost:upgCost(c,170000,c.factoryLv),hint:"Tang GDP (+9%/lv) & tang viec lam +2%"},
    {id:7,label:`+Khu dan cu (Lv.${c.residentialLv})`,cost:upgCost(c,150000,c.residentialLv),hint:"Tang dan so (+5%/lv) & giam toi pham"},
    {id:8,label:`+Trai quan su (Lv.${c.militaryCampLv})`,cost:upgCost(c,165000,c.militaryCampLv),hint:"+75K quan luc ngay & tang co hoi ra Tuong"},
    {id:9,label:`Chong phan boi (Lv.${c.counterIntelLv})`,cost:upgCost(c,140000,c.counterIntelLv),hint:"Giam ti le phan boi & +5 Tri tue ngay"},
    {id:10,label:`An dan & Kinh te (Lv.${c.econSecurityLv})`,cost:upgCost(c,160000,c.econSecurityLv),hint:"Tang viec lam, giam toi pham & phan doi -8%"},
    {id:11,label:`Hoc vien Tuong (Lv.${c.academyLv})`,cost:upgCost(c,175000,c.academyLv),hint:"+90K quan luc & tang ti le ra Tuong +5%"}
  ];
}
function buyUpgrade(id, cost) {
  const c = country;
  if (c.gdp < cost) return;
  c.gdp -= cost;
  if (id === 0) { c.airDefenseLv++; addLog(`Nang cap PHONG KHONG Lv.${c.airDefenseLv}`, "#38bdf8"); }
  if (id === 1) { c.launcherLv++; if (c.activeEnemies.length) c.activeEnemies[c.focusedEnemyIdx].milPower = Math.max(0, c.activeEnemies[c.focusedEnemyIdx].milPower - 120000); addLog(`Nang cap BE PHONG Lv.${c.launcherLv}`, "#38bdf8"); }
  if (id === 2) { c.waterwayLv++; c.empRate = Math.min(0.95, c.empRate + 0.015); addLog(`Nang cap DUONG THUY Lv.${c.waterwayLv}`, "#6eeb9b"); }
  if (id === 3) { c.aviationLv++; c.milPower += 85000; addLog(`Nang cap HANG KHONG Lv.${c.aviationLv} (+85K quan)`, "#38bdf8"); }
  if (id === 4) { c.groundDefenseLv++; addLog(`Nang cap PHONG THU BO Lv.${c.groundDefenseLv}`, "#38bdf8"); }
  if (id === 5) { c.diplomacyLv++; c.betrayalChance = Math.max(0.01, c.betrayalChance - 0.012); addLog(`Nang cap NGOAI GIAO Lv.${c.diplomacyLv}`, "#38bdf8"); }
  if (id === 6) { c.factoryLv++; c.empRate = Math.min(0.95, c.empRate + 0.02); addLog(`Xay NHA MAY Lv.${c.factoryLv}`, "#6eeb9b"); }
  if (id === 7) { c.residentialLv++; c.crimeRate = Math.max(0.01, c.crimeRate - 0.005); addLog(`Mo rong KHU DAN CU Lv.${c.residentialLv}`, "#6eeb9b"); }
  if (id === 8) { c.militaryCampLv++; c.milPower += 75000; addLog(`Xay TRAI QUAN SU Lv.${c.militaryCampLv} (+75K quan)`, "#38bdf8"); }
  if (id === 9) { c.counterIntelLv++; c.betrayalChance = Math.max(0.01, c.betrayalChance - 0.02); c.intellect += 5; addLog(`CHONG PHAN BOI Lv.${c.counterIntelLv}`, "#38bdf8"); }
  if (id === 10) { c.econSecurityLv++; c.empRate = Math.min(0.95, c.empRate + 0.02); c.crimeRate = Math.max(0.01, c.crimeRate - 0.008); c.protestLevel = Math.max(0, c.protestLevel - 0.08); addLog(`AN DAN & KINH TE Lv.${c.econSecurityLv}`, "#6eeb9b"); }
  if (id === 11) { c.academyLv++; c.generalChance = Math.min(0.88, c.generalChance + 0.05); c.milPower += 90000; addLog(`HOC VIEN TUONG Lv.${c.academyLv} (+90K quan)`, "#facc15"); }
  renderUpgrades();
}

function renderUpgrades() {
  const box = document.getElementById("upg-grid");
  box.innerHTML = "";
  for (const u of getUpgradeList()) {
    const b = document.createElement("button");
    b.className = "btn upg-btn";
    b.disabled = country.gdp < u.cost;
    b.innerHTML = `<div>${u.label}</div><div class="gold">${fmt(u.cost)}</div>`;
    b.onmouseenter = () => document.getElementById("hover-hint").textContent = "Giải thích: " + u.hint;
    b.onclick = () => buyUpgrade(u.id, u.cost);
    box.appendChild(b);
  }
}

function openWarModal() {
  const list = document.getElementById("war-list");
  list.innerHTML = "";
  worldRivals.forEach(r => {
    const fighting = country.activeEnemies.some(e => e.name === r.name);
    const card = document.createElement("div");
    card.className = "card";
    card.style.cursor = "pointer";
    card.style.borderColor = fighting ? "#facc15" : "#4b5c78";
    card.innerHTML = `
      <div class="gold" style="font-weight:700;font-size:17px;">${r.name} [${PERS_NAMES[r.personality]}] ${fighting ? "(ĐANG GIAO TRANH)" : ""}</div>
      <div class="sky" style="font-size:12px;margin:4px 0;">${r.tagLine}</div>
      <div style="font-size:13px;">Dân: ${fmt(r.population)} | GDP (cướp ~45%): ${fmt(r.gdp)} | Quân: ${fmt(r.milPower)} | HN: ${fmt(r.nuclearPower)}</div>
    `;
    card.onclick = () => {
      if (!fighting) {
        country.activeEnemies.push({ ...r });
        if (country.warYears === 0) country.warYears = 1;
        addLog(`TUYEN CHIEN voi ${r.name}! Suc dich: ${fmt(r.milPower)}`, "#f87171");
      }
      showScreen("screen-play");
    };
    list.appendChild(card);
  });
  showScreen("screen-war");
}

function openNukeModal() {
  if (country.nuclearActive) return;
  renderNukeModal();
  showScreen("screen-nuke");
}
function renderNukeModal() {
  const c = country;
  const reqs = [0, 25000, 80000, 180000, 350000];
  document.getElementById("nuke-header-stats").textContent =
    `Kho hạt nhân: ${fmt(c.nuclearPower)} | Nhiệt chống HN: ${(c.peaceBacklash*100).toFixed(0)}% | Đổ nát: ${(c.countryRuin*100).toFixed(0)}% | Phản đối: ${(c.protestLevel*100).toFixed(0)}%`;

  const tList = document.getElementById("nuke-target-list");
  tList.innerHTML = "";
  worldRivals.forEach((r, i) => {
    const d = document.createElement("div");
    d.className = "card";
    d.style.padding = "9px 12px"; d.style.cursor = "pointer";
    d.style.borderColor = i === selectedNukeRivalIdx ? "#facc15" : "#4b5c78";
    d.style.background = i === selectedNukeRivalIdx ? "#6e1c26" : "#1b202c";
    d.textContent = `${r.name} [${PERS_NAMES[r.personality]}] | Quân: ${fmt(r.milPower)} | HN: ${fmt(r.nuclearPower)}`;
    d.onclick = () => { selectedNukeRivalIdx = i; renderNukeModal(); };
    tList.appendChild(d);
  });

  const titles = [
    ["1. HẠT NHÂN NHỎ (Cần >= 25K)", "Đổ nát +8%, Phản đối +15%, Chống HN +14%"],
    ["2. HẠT NHÂN TẦM TRUNG (Cần >= 80K)", "Đổ nát +15%, Phản đối +24%, Chống HN +24%"],
    ["3. HẠT NHÂN CỠ LỚN (Cần >= 180K)", "Đổ nát +25%, Phản đối +36%, Chống HN +38% (Có thể mất Tướng + bụi phóng xạ)"],
    ["4. TẬN THẾ NHÂN TẠO (Cần >= 350K)", "Đổ nát +42%, Phản đối +52%, Chống HN +60% (Hủy diệt + bụi phóng xạ dài)"]
  ];
  const tierBox = document.getElementById("nuke-tier-list");
  tierBox.innerHTML = "";
  titles.forEach((t, idx) => {
    const tier = idx + 1, enough = c.nuclearPower >= reqs[tier];
    const d = document.createElement("div");
    d.className = "card"; d.style.cursor = "pointer";
    d.style.borderColor = selectedNukeTier === tier ? "#facc15" : (enough ? "#f87171" : "#475569");
    d.style.background = selectedNukeTier === tier ? "#7d202e" : "#1b202c";
    d.innerHTML = `<div class="${enough?'gold':'muted'}" style="font-weight:700;">${t[0]}</div><div style="font-size:12px;">${t[1]}</div>`;
    d.onclick = () => { selectedNukeTier = tier; renderNukeModal(); };
    tierBox.appendChild(d);
  });
  const btn = document.getElementById("btn-confirm-nuke");
  btn.disabled = c.nuclearPower < reqs[selectedNukeTier];
  btn.textContent = `XÁC NHẬN PHÓNG HẠT NHÂN VAO ${worldRivals[selectedNukeRivalIdx]?.name || ""}!`;
}
function confirmNuke() {
  strikeTargetWithNuclear(selectedNukeRivalIdx, selectedNukeTier);
  showScreen("screen-play");
}

function renderSummary() {
  const c = country, s = c.personality, t = c.popTier;
  document.getElementById("summary-body").innerHTML = `
    <div><b>Quốc gia:</b> <span class="gold">${c.name}</span> [${PERS_NAMES[s]} | Dân ${TIER_NAMES[t]}]</div>
    <div><b>Thời điểm:</b> N${String(c.day).padStart(2,"0")}/T${String(c.month).padStart(2,"0")}/Năm ${c.year} | <b>Kỷ lục:</b> ${prog.bestYears[s][t]} năm (${prog.bestNations[s][t]})</div>
    ${c.achievedNewRecord ? '<div class="green"><b>KỶ LỤC MỚI CHO NHÓM NÀY!</b></div>' : ''}
    <div class="red"><b>Nguyên nhân sụp đổ:</b> ${c.collapseReason}</div>
    <div class="sky">Dân số: ${fmt(c.population)} | GDP: ${fmt(c.gdp)} | Quân lực: ${fmt(c.milPower)} | Hạt nhân: ${fmt(c.nuclearPower)} | Đổ nát: ${(c.countryRuin*100).toFixed(0)}%</div>
  `;
}

function renderRecords() {
  const grid = document.getElementById("records-grid");
  grid.innerHTML = "";
  for (let s = 0; s < 3; s++) {
    let html = `<div class="card"><h3 class="sky">Phong cách: ${PERS_NAMES[s]}</h3><hr style="border-color:#334155;">`;
    for (let t = 0; t < 3; t++) {
      const yrs = prog.bestYears[s][t], nat = prog.bestNations[s][t];
      html += `<div style="margin:14px 0;">
        <div style="font-weight:700;">Số lượng: ${TIER_NAMES[t]}</div>
        <div style="font-size:22px;font-weight:700;" class="${yrs>0?'gold':'muted'}">${yrs>0?yrs+' năm':'Chưa có (0 năm)'}</div>
        ${yrs>0 && nat ? `<div class="green" style="font-size:13px;">Quốc gia: ${nat}</div>` : ''}
        <div class="muted" style="font-size:12px;">${TIER_RANGES[t]}</div>
      </div>`;
    }
    grid.innerHTML += html + `</div>`;
  }
}

function renderAchievements() {
  const filter = document.getElementById("ach-filter").value;
  document.getElementById("ach-header").textContent = `DANH SÁCH THÀNH TỰU (${prog.unlockedCount()} / ${ACH_DEFS.length})`;
  const list = document.getElementById("ach-list");
  list.innerHTML = "";
  for (const it of ACH_DEFS) {
    if (filter !== "all" && String(it.tier) !== filter) continue;
    const u = prog.unlocked[it.id], col = TIER_COLOR[it.tier];
    const row = document.createElement("div");
    row.className = "ach-item" + (u ? " unlocked" : "");
    row.innerHTML = `
      <div>
        <span style="color:${col};font-weight:700;font-size:12px;">[${TIER_LABEL[it.tier]}]</span>
        <b style="margin-left:8px;color:${u?'#fff':'#94a3b8'};">${it.title}</b>
        <div style="font-size:13px;color:${u?'#cbd5e1':'#64748b'};margin-top:3px;">${it.desc}</div>
      </div>
      <div style="font-size:12px;color:${col};white-space:nowrap;">${u ? `Đã mở (Năm ${u.year} - ${u.nation})` : "Chưa mở"}</div>
    `;
    list.appendChild(row);
  }
}

function drawChart() {
  const cv = document.getElementById("chart"), ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  const h = country.history;
  if (h.length < 2) return;
  const maxPop = Math.max(1, ...h.map(x => x.pop));
  const maxGdp = Math.max(1, ...h.map(x => Math.abs(x.gdp)));
  const maxMil = Math.max(1, ...h.map(x => x.mil));
  const stepX = (cv.width - 36) / (h.length - 1);
  const drawLine = (key, maxV, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath();
    h.forEach((pt, i) => {
      const x = 18 + i * stepX;
      const y = cv.height - 16 - (Math.max(0, pt[key]) / maxV) * (cv.height - 44);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  drawLine("pop", maxPop, "#38bdf8");
  drawLine("gdp", maxGdp, "#6eeb9b");
  drawLine("mil", maxMil, "#f87171");
  ctx.fillStyle = "#94a3b8"; ctx.font = "12px sans-serif";
  ctx.fillText(`Gia x${country.marketVolatility.toFixed(2)} | Chong HN ${(country.peaceBacklash*100).toFixed(0)}% | Xanh duong: Dan | Xanh la: GDP | Do: Quan`, 14, 16);
}

function renderPlayUI() {
  const c = country;
  document.body.classList.toggle("nuke-bg", c.nuclearActive);
  const best = prog.bestYears[c.personality][c.popTier], bestNat = prog.bestNations[c.personality][c.popTier];
  document.getElementById("hud-title").textContent =
    `${c.name} [${PERS_NAMES[c.personality]} | Dan ${TIER_NAMES[c.popTier]}] | N${String(c.day).padStart(2,"0")}/T${String(c.month).padStart(2,"0")}/Nam ${c.year} (KL: ${best}${bestNat?" - "+bestNat:""})`;
  document.getElementById("halt-badge").textContent = c.haltDecayTimer > 0 ? `Ham mat dan: ${c.haltDecayTimer.toFixed(1)}s` : "";

  const ra = document.getElementById("red-alert"), yw = document.getElementById("year-prog-wrap");
  if (c.redAlertActive) { ra.style.display = "block"; ra.textContent = "BAO DONG DO: " + c.redAlertReason; yw.style.display = "none"; }
  else { ra.style.display = "none"; yw.style.display = "block"; document.getElementById("year-prog-fill").style.width = `${clamp(c.yearTimer/60,0,1)*100}%`; }

  const civ = c.population * c.civilianRatio, mil = c.population * (1 - c.civilianRatio);
  document.getElementById("lbl-civ").textContent = `Dan thuong: ${Math.round(c.civilianRatio*100)}%`;
  document.getElementById("lbl-mil").textContent = `Quan doi: ${100 - Math.round(c.civilianRatio*100)}%`;
  document.getElementById("lbl-dep").textContent = `Quan ra tran moi giay: ${Math.round(c.deployRatePerSec*100)}%`;
  document.getElementById("lbl-dep-val").textContent = `Quan ra tran/s: ${fmt(mil * c.deployRatePerSec)}`;
  document.getElementById("lbl-int").textContent = `Dan duoc nha nuoc nhan: ${Math.round(c.stateIntakeRatio*100)}%`;
  document.getElementById("lbl-int-val").textContent = `Da nhan: ${fmt(c.population * c.stateIntakeRatio)}`;

  const wi = document.getElementById("war-or-intel");
  if (c.activeEnemies.length) {
    const our = getTotalCombat(c), foe = Math.max(1, getTotalEnemyPow(c));
    const share = clamp(our / (our + foe), 0.05, 0.95) * 100;
    wi.innerHTML = `<div class="war-bar"><div class="ours" style="width:${share}%"></div><div class="theirs"></div><div class="txt"><span>${c.name}: ${fmt(our)}</span><span>DICH (${c.activeEnemies.length}): ${fmt(foe)}</span></div></div>`;
  } else wi.innerHTML = `<div class="intel-bar">${c.intelNote}</div>`;

  const rCost = upgCost(c,120000,c.rewardCivCount), pCost = upgCost(c,150000,c.repairCountryCount),
        caCost = upgCost(c,165000,c.callPopCount), hCost = upgCost(c,110000,c.haltDecayCount),
        nCost = upgCost(c,220000,c.nukeInvestCount),
        tCost = Math.round((180000*(1+c.warYears*0.25)/(1+c.diplomacyLv*0.12))/1000)*1000;
  document.getElementById("btn-reward").textContent = `Thuong dan ${fmt(rCost)}`;
  document.getElementById("btn-reward").disabled = c.rewardCivCooldown > 0 || c.gdp < rCost;
  document.getElementById("btn-repair").textContent = `Sua nuoc ${fmt(pCost)}`;
  document.getElementById("btn-repair").disabled = c.repairCountryCooldown > 0 || c.gdp < pCost;
  document.getElementById("btn-callpop").textContent = `Moi dan ${fmt(caCost)}`;
  document.getElementById("btn-callpop").disabled = c.callPopCooldown > 0 || c.gdp < caCost;
  document.getElementById("btn-halt").textContent = `Ham mat ${fmt(hCost)}`;
  document.getElementById("btn-halt").disabled = c.haltDecayCooldown > 0 || c.gdp < hCost;
  document.getElementById("btn-inv-nuke").textContent = `Dau tu HN ${fmt(nCost)}`;
  document.getElementById("btn-inv-nuke").disabled = c.gdp < nCost;
  document.getElementById("btn-draft").textContent = c.mobilizedPrisoners ? "Da dong vien" : "Dong vien tu";
  document.getElementById("btn-draft").disabled = !c.activeEnemies.length || c.mobilizedPrisoners;
  document.getElementById("btn-loan").textContent = c.usedEmergencyLoan ? "Da vay" : "Vay +850K";
  document.getElementById("btn-loan").disabled = c.usedEmergencyLoan || c.gdp >= 150000;
  document.getElementById("btn-stance").textContent = c.stance===1 ? "TT: PHONG THU" : (c.stance===2 ? "TT: HIEU CHIEN" : "TT: CAN BANG");
  document.getElementById("btn-nuke-modal").textContent = c.nuclearActive ? `NO: ${c.nuclearActiveTimer.toFixed(1)}s` : "PHONG HN";
  document.getElementById("btn-nuke-modal").disabled = c.nuclearActive;
  document.getElementById("btn-truce").textContent = c.activeEnemies.length ? `Ngung ban ${fmt(tCost)}` : "Khong chien";
  document.getElementById("btn-truce").disabled = !c.activeEnemies.length || c.gdp < tCost;
  document.getElementById("btn-policy").textContent = `CS: ${POLICY_NAMES[c.policy]}`;

  renderUpgrades();
  drawChart();
  document.getElementById("log-list").innerHTML = c.logs.map(l => `<div class="log-item" style="color:${l.color}">${l.text}</div>`).join("");

  const sp = document.getElementById("stats-panel");
  if (!showAdvancedStats) {
    sp.innerHTML = `
      <div class="stat-line sky"><b>Dan so:</b> ${fmt(c.population)}</div>
      <div class="stat-line ${c.gdp>=0?'green':'red'}"><b>GDP:</b> ${fmt(c.gdp)}</div>
      <div class="stat-line orange"><b>Suc manh quan:</b> ${fmt(c.milPower)}</div>
      <div class="stat-line violet"><b>Suc manh hat nhan:</b> ${fmt(c.nuclearPower)}</div>
    `;
  } else {
    const unemp = Math.max(0, civ * (1 - c.empRate)), crim = civ * c.crimeRate;
    sp.innerHTML = `
      <div class="stat-line">Dan thuong: <b>${fmt(civ)}</b> | That nghiep: <b>${fmt(unemp)}</b></div>
      <div class="stat-line muted">Toi pham: ${fmt(crim)} | Tu nhan: ${fmt(c.prisonersCount)} | Minh: ${c.allyName}</div>
      <div class="stat-line ${c.lastGdpPerSec>=0?'green':'red'}">Tien tang/s: ${fmt(c.lastGdpPerSec)}/s | GDP: ${fmt(c.gdp)}</div>
      <div class="stat-line orange">Linh quen: ${fmt(mil*0.45)} | Linh thuong: ${fmt(mil*0.55)} | Tuong: ${c.generals.length}</div>
      <div class="stat-line violet">Hat nhan: ${fmt(c.nuclearPower)} | Tri tue: ${c.intellect.toFixed(1)} | Chong HN: ${(c.peaceBacklash*100).toFixed(0)}%</div>
      <div class="stat-line ${c.countryRuin>=0.65?'red':'gold'}">Phan doi: ${(c.protestLevel*100).toFixed(0)}% | Do xuong cap: ${(c.countryRuin*100).toFixed(0)}% | Buxa: ${c.falloutYears.toFixed(0)} nam</div>
    `;
  }
  document.getElementById("nuke-meter-lbl").textContent = `Thuoc do Hat nhan: ${fmt(c.nuclearPower)}`;
  document.getElementById("nuke-fill").style.width = `${clamp(c.nuclearPower/400000,0,1)*100}%`;

  document.getElementById("gen-header").textContent = `Tuong linh (${c.generals.length}) | He so: x${getGenMult(c).toFixed(2)} (Bam de doi vai tro)`;
  const gList = document.getElementById("gen-list");
  gList.innerHTML = "";
  c.generals.slice(0, 6).forEach(g => {
    const d = document.createElement("div");
    d.className = "gen-item";
    d.style.color = g.role === ROLE_FRONT ? "#f1f5f9" : "#38bdf8";
    d.textContent = `- ${g.name} [${TRAIT_NAMES[g.trait]} | ${g.role===ROLE_FRONT?"Mat Tran":"Noi Tri"}] ${g.age}t | +${Math.round(g.bonusPower*100)}%`;
    d.onclick = () => { g.role = g.role === ROLE_FRONT ? ROLE_ADMIN : ROLE_FRONT; addLog(`Tuong ${g.name} chuyen sang ${g.role===ROLE_FRONT?"Mat Tran":"Noi Tri"}.`, "#facc15"); };
    gList.appendChild(d);
  });

  const eb = document.getElementById("active-enemies-box");
  if (c.activeEnemies.length) {
    eb.innerHTML = `<div class="orange" style="font-size:13px;font-weight:700;margin-top:10px;">Muc tieu dang giao tranh (Bam de uu tien):</div>`;
    c.activeEnemies.slice(0, 4).forEach((e, i) => {
      const t = document.createElement("span");
      t.className = "foe-tag" + (i === c.focusedEnemyIdx ? " focused" : "");
      t.textContent = `${i===c.focusedEnemyIdx?"[*]":"[-]"} ${e.name}: ${fmt(e.milPower)}`;
      t.onclick = () => { c.focusedEnemyIdx = i; };
      eb.appendChild(t);
    });
  } else eb.innerHTML = "";

  document.getElementById("infra-summary").textContent =
    `Ha tang: PK:${c.airDefenseLv} | BP:${c.launcherLv} | Thuy:${c.waterwayLv} | HK:${c.aviationLv} | Bo:${c.groundDefenseLv} | NgG:${c.diplomacyLv} | NM:${c.factoryLv} | Dan:${c.residentialLv} | Trai:${c.militaryCampLv}`;
}

function exportSave() {
  const blob = new Blob([JSON.stringify({ bestYears: prog.bestYears, bestNations: prog.bestNations, unlocked: prog.unlocked }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "wwgame_save.json";
  a.click();
}
function importSave(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data.bestYears) && Array.isArray(data.bestNations)) {
        prog.bestYears = data.bestYears; prog.bestNations = data.bestNations;
      }
      if (data.unlocked && typeof data.unlocked === "object") prog.unlocked = data.unlocked;
      prog.save();
      showToast("Nhập Save thành công", "Đã khôi phục kỷ lục 3×3 và thành tựu.", "#6eeb9b");
      showScreen("screen-main");
    } catch { showToast("Lỗi file Save", "File JSON không hợp lệ.", "#f87171"); }
  };
  reader.readAsText(file);
}
function resetSave() {
  if (!confirm("Xóa toàn bộ kỷ lục 3×3 và 29 thành tựu đã lưu?")) return;
  localStorage.removeItem("wwgame_records_v3");
  localStorage.removeItem("wwgame_ach_v3");
  prog.bestYears = [[0,0,0],[0,0,0],[0,0,0]];
  prog.bestNations = [["","",""],["","",""],["","",""]];
  prog.unlocked = {};
  showToast("Đã xóa dữ liệu", "Bắt đầu lại từ đầu.", "#facc15");
  showScreen("screen-main");
}
