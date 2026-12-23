prog.load();
prog.resetForNewMatch();
document.getElementById("menu-ach-title").textContent = `[3] DANH SÁCH THÀNH TỰU (${prog.unlockedCount()} / ${ACH_DEFS.length})`;

let lastTime = performance.now();
function loop(now) {
  const rawDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (activeScreen === "screen-play" && country) {
    tickSimulation(rawDt);
    renderPlayUI();
  }
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", e => {
  if (activeScreen === "screen-play") {
    if (e.code === "KeyP") togglePause();
    if (e.code === "KeyT") cycleSpeed();
    if (e.code === "Space") { e.preventDefault(); skipYear(); }
  } else if (activeScreen === "screen-summary") {
    if (e.code === "KeyR") startMatch(selectedStyle, selectedPopTier);
    if (e.code === "KeyM") showScreen("screen-main");
  } else if (e.code === "Escape" || e.code === "KeyM") {
    if (activeScreen === "screen-war" || activeScreen === "screen-nuke") showScreen("screen-play");
    else if (activeScreen === "screen-pop") showScreen("screen-style");
    else if (activeScreen !== "screen-main") showScreen("screen-main");
  }
});

requestAnimationFrame(loop);
