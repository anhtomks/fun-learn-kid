/* 📱 Chế độ cho bé — Full screen + back button
   Keeps small fingers away from the browser's own buttons:
   - Full screen (Android, iPad, computers): a ⛶ button in the header, and — when the parent
     setting is on — any tap puts the app back into full screen if the child left it.
     Browsers only allow full screen right after a tap, so it can't switch on by itself.
   - Installed app (manifest.webmanifest): opened from the home screen it has no browser bar
     at all. This is the only way on iPhone, where pages can't go full screen.
   - Back button: goes to the app's home screen instead of leaving the app.
   Settings live on this device. Used by games/parents.js through window.Kiosk. */
(() => {
  const root = document.documentElement;
  const canFullscreen = !!(root.requestFullscreen || root.webkitRequestFullscreen) &&
    (document.fullscreenEnabled !== false) && (document.webkitFullscreenEnabled !== false);
  const inFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  // Opened from the home-screen icon. (Chrome also reports "display-mode: fullscreen" while a page
  // is merely in full screen, so that case doesn't count as installed.)
  const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true ||
    (matchMedia("(display-mode: fullscreen)").matches && !inFullscreen());
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(navigator.userAgent);

  let settings = store.get("kidMode", { fullscreen: true, holdBack: true });
  let installPrompt = null;      // Android/Chrome "install app" prompt, when the browser offers one
  let backArmed = false;

  function enterFullscreen() {
    if (!canFullscreen || inFullscreen() || isInstalled()) return;
    try {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      const p = req.call(root, { navigationUI: "hide" });
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }
  function exitFullscreen() {
    if (!inFullscreen()) return;
    try {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      const p = ex.call(document);
      if (p && p.catch) p.catch(() => {});
    } catch {}
  }

  /* ---------- ⛶ button in the header ---------- */
  addStyle(`
    #fsBtn { width: 52px; height: 52px; padding: 0; display: grid; place-items: center; flex-shrink: 0; }
    #fsBtn svg { width: 26px; height: 26px; }
    @media (max-width: 600px) { #fsBtn { width: 44px; height: 44px; } #fsBtn svg { width: 22px; height: 22px; } }
  `);
  const fsBtn = document.createElement("button");
  fsBtn.className = "round hide";
  fsBtn.id = "fsBtn";
  fsBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#3b2f4a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;
  fsBtn.addEventListener("click", () => { sfx.tap(); enterFullscreen(); });
  $("profileChip").before(fsBtn);

  function updateButton() {
    fsBtn.setAttribute("aria-label", tr("Toàn màn hình", "Full screen"));
    fsBtn.classList.toggle("hide", !canFullscreen || inFullscreen() || isInstalled());
  }
  document.addEventListener("fullscreenchange", updateButton);
  document.addEventListener("webkitfullscreenchange", updateButton);
  updateButton();

  /* ---------- Every tap: back to full screen, and keep the back button inside the app ---------- */
  // pointerup/click count as a "tap" for the browser, which is what full screen and history need.
  const onTap = () => {
    if (settings.fullscreen) enterFullscreen();
    if (settings.holdBack && !backArmed) {
      history.pushState({ kidMode: true }, "");
      backArmed = true;
    }
  };
  document.addEventListener("pointerup", onTap, true);
  document.addEventListener("click", onTap, true);

  // Back button / swipe: go to the app's home screen instead of leaving the page.
  // (Popups such as "Time's up" stay; the screen-time lock shows again on the home screen.)
  window.addEventListener("popstate", () => {
    backArmed = false;
    if (!settings.holdBack) return;
    stopVoice();
    if (current !== "home" && current !== "profiles") go("home");
  });

  /* ---------- Install as an app (Android/Chrome offers this; iPhone uses Share → Add to Home Screen) ---------- */
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installPrompt = e;
    if (current === "parents" && GAMES.parents) GAMES.parents.start();
  });
  window.addEventListener("appinstalled", () => { installPrompt = null; });

  /* ---------- Used by the parents' corner ---------- */
  window.Kiosk = {
    canFullscreen, isIOS, isAndroid,
    get fullscreen() { return settings.fullscreen; },
    get holdBack() { return settings.holdBack; },
    setFullscreen(on) {
      settings.fullscreen = on;
      store.set("kidMode", settings);
      if (on) enterFullscreen();                          // called from a tap, so the browser allows it
      else {
        // The same tap may already have asked for full screen (see onTap): leave again once that settles.
        exitFullscreen();
        setTimeout(exitFullscreen, 400);
      }
    },
    setHoldBack(on) { settings.holdBack = on; store.set("kidMode", settings); },
    status: () => ({ installed: isInstalled(), fullscreen: inFullscreen() }),
    canInstall: () => !!installPrompt,
    async install() {
      if (!installPrompt) return false;
      installPrompt.prompt();
      const choice = await installPrompt.userChoice.catch(() => null);
      installPrompt = null;
      return !!choice && choice.outcome === "accepted";
    },
    enterFullscreen,
  };
})();
