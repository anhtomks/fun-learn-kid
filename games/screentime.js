/* ⏰ Giới hạn thời gian chơi — Screen time
   Parents choose how long one play session lasts and how long the break is.
   - Play time counts only while the app is on screen, and not in the parents' screens.
   - One minute before the end the child gets a spoken warning.
   - When time is up: back to the home screen, a "Time's up" popup that can't be closed,
     with a countdown. The app opens again by itself after the break, or a parent can
     unlock it in the parents' corner (behind the parent gate).
   Settings and the lock are stored on this device, so reloading the page doesn't skip a break.
   Used by games/parents.js through window.ScreenTime. */
(() => {
  const LIMITS = [0, 15, 30, 45, 60, 90];        // minutes of play; 0 = no limit
  const RESTS = [15, 30, 60, 120, -1];           // minutes of break; -1 = until tomorrow
  const PARENT_SCREENS = ["parents", "voices"];  // time spent here doesn't count

  let settings = store.get("screenTime", { limit: 0, rest: 30 });
  let state = store.get("screenTimeState", { used: 0, lockedUntil: 0 });
  let last = Date.now();
  let warned = false;
  let sinceSave = 0;

  addStyle(`
    #gate { z-index: 95; }                         /* the parent gate opens on top of the lock */
    #lockModal { z-index: 90; background: rgba(32, 33, 80, .82); }
    .lock-card { align-items: center; text-align: center; gap: 10px; }
    .lock-card .ico { width: 120px; height: 120px; animation: st-sleep 2.4s ease-in-out infinite; }
    @keyframes st-sleep { 50% { transform: translateY(-8px) rotate(-6deg); } }
    .lock-card .ttl { font-size: 30px; font-weight: 800; }
    .lock-card .msg { font-size: 19px; color: var(--muted); font-weight: 600; }
    .lock-card .cd { font-size: 44px; font-weight: 800; color: var(--c2); font-variant-numeric: tabular-nums; }
    .st-toast { position: fixed; left: 50%; top: 92px; transform: translateX(-50%); z-index: 85;
      background: #fff3c4; color: var(--ink); border-radius: 20px; box-shadow: var(--shadow);
      padding: 10px 20px; font-size: 20px; font-weight: 800; animation: popin .3s; max-width: calc(100% - 32px); text-align: center; }
  `);

  const modal = document.createElement("div");
  modal.className = "modal hide";
  modal.id = "lockModal";
  modal.innerHTML = `
    <div class="modal-card lock-card">
      <div class="ico"></div>
      <div class="ttl" id="lockTitle"></div>
      <div class="msg" id="lockMsg"></div>
      <div class="cd" id="lockCountdown"></div>
      <button class="btn-ghost" id="lockParent"></button>
    </div>`;
  document.body.appendChild(modal);

  const save = () => { store.set("screenTimeState", state); sinceSave = 0; };
  const isLocked = () => state.lockedUntil > Date.now();
  const nextMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
  /** Countdown text: "4:59", or "1:05:09" when an hour or more is left. */
  const countdown = ms => {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = String(s % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  };
  const clock = t => new Date(t).toLocaleTimeString(mode === "en" ? "en-US" : "vi-VN", { hour: "2-digit", minute: "2-digit" });

  function toast(vi, en) {
    const t = document.createElement("div");
    t.className = "st-toast";
    t.textContent = tr(vi, en);
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 6000);
  }

  /* ---------- Lock popup ---------- */
  function renderLock() {
    modal.querySelector(".ico").innerHTML = Mit.svg("sleepy", { hat: Mit.currentHat() });   // Mít sleeps during the break
    $("lockTitle").textContent = tr("Hết giờ chơi rồi!", "Time's up!");
    $("lockParent").textContent = tr("🔒 Dành cho bố mẹ", "🔒 For grown-ups");
    const untilTomorrow = settings.rest === -1;
    $("lockMsg").textContent = untilTomorrow
      ? tr("Bé nghỉ ngơi nhé. Ngày mai mình chơi tiếp!", "Time to rest. Let's play again tomorrow!")
      : tr("Bé nghỉ ngơi một chút nhé. App sẽ mở lại sau:", "Time for a little break. The app opens again in:");
    $("lockCountdown").textContent = untilTomorrow ? `🌙 ${clock(state.lockedUntil)}` : countdown(state.lockedUntil - Date.now());
  }
  function showLock() {
    renderLock();
    modal.classList.remove("hide");
  }
  function hideLock() { modal.classList.add("hide"); }

  $("lockParent").addEventListener("click", () => {
    sfx.tap();
    parentGate(() => { hideLock(); go("parents"); });
  });

  /* ---------- Locking / unlocking ---------- */
  function lockNow() {
    state.lockedUntil = settings.rest === -1 ? nextMidnight() : Date.now() + settings.rest * 60000;
    state.used = 0;
    warned = false;
    save();
    document.querySelectorAll(".st-toast").forEach(t => t.remove());
    go("home");
    showLock();
    speak("Hết giờ chơi rồi! Bé nghỉ ngơi một chút nhé.", "Time's up! Let's take a break now.");
  }

  function unlock(byItself) {
    state.lockedUntil = 0;
    state.used = 0;
    warned = false;
    save();
    hideLock();
    if (byItself && !document.hidden) speak("Bé có thể chơi tiếp rồi!", "You can play again!");
  }

  /* ---------- Clock: runs every second ---------- */
  function tick() {
    const now = Date.now();
    const dt = Math.min(now - last, 2000);   // ignore time while the phone was asleep
    last = now;

    if (state.lockedUntil) {
      if (now >= state.lockedUntil) unlock(true);
      else if (!PARENT_SCREENS.includes(current)) showLock();
      return;
    }
    if (!settings.limit || document.hidden || PARENT_SCREENS.includes(current)) return;

    state.used += dt;
    if (++sinceSave >= 5) save();
    const left = settings.limit * 60000 - state.used;
    if (left <= 60000 && !warned) {
      warned = true;
      toast("⏰ Còn 1 phút nữa là hết giờ chơi!", "⏰ One more minute of play time!");
      speak("Còn một phút nữa là hết giờ chơi nhé!", "One more minute of play time!");
    }
    if (left <= 0) lockNow();
  }
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => { last = Date.now(); if (document.hidden) save(); });

  // While locked, every screen except the parents' ones shows the popup right away.
  const plainGo = go;
  go = function (screen) {
    plainGo(screen);
    if (isLocked() && !PARENT_SCREENS.includes(screen)) showLock();
  };

  // Opening the app during a break shows the popup straight away.
  if (isLocked()) showLock();
  else if (state.lockedUntil) unlock(false);

  /* ---------- Used by the parents' corner ---------- */
  window.ScreenTime = {
    LIMITS, RESTS,
    get limit() { return settings.limit; },
    get rest() { return settings.rest; },
    setLimit(min) { settings.limit = min; warned = false; store.set("screenTime", settings); },
    setRest(min) { settings.rest = min; store.set("screenTime", settings); },
    /** { locked, lockedUntil, usedMin, leftMs } */
    status() {
      return {
        locked: isLocked(),
        lockedUntil: state.lockedUntil,
        usedMs: state.used,
        leftMs: settings.limit ? Math.max(0, settings.limit * 60000 - state.used) : null,
      };
    },
    unlockNow() { unlock(false); },
    resetTimer() { state.used = 0; warned = false; save(); },
    clock,
  };
})();
