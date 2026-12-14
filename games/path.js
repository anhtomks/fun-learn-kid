/* 🗺️ "Hôm nay chơi gì?" — today's learning path + activity log
   - Each day every child gets 4 games from 4 different areas (letters, math, thinking, discovery,
     art, feelings & habits), favouring the areas they've played least this week.
   - Each step has a small goal (e.g. 3 right answers, 1 finished puzzle, 6 animals heard).
     When it's reached, Mít offers the next step; finishing all 4 earns a bonus gift.
   - Logs what each child played per day (games + minutes) for the parents' report.
   Games report progress through praise() (a right answer / finished activity) and through the
   "tap to discover" screens (animals, vehicles, letters). window.Path is used by rewards/report. */
(() => {
  const AREAS = [
    { id: "lang", e: "🔤", vi: "Chữ & ngôn ngữ", en: "Letters & words", games: ["abc", "phonics", "trace", "story"] },
    { id: "math", e: "🔢", vi: "Toán", en: "Math", games: ["count", "compare"] },
    { id: "logic", e: "🧠", vi: "Tư duy", en: "Thinking", games: ["puzzle", "sort", "logic"] },
    { id: "world", e: "🌍", vi: "Khám phá", en: "Discovery", games: ["animals", "vehicles", "colors"] },
    { id: "art", e: "🎨", vi: "Sáng tạo", en: "Creativity", games: ["coloring", "music"] },
    { id: "life", e: "💛", vi: "Cảm xúc & thói quen", en: "Feelings & habits", games: ["feelings", "routine"] },
  ];
  // How much makes a step "done": wins = right answers / finished activities, taps = things explored
  const GOALS = {
    count: { wins: 3 }, colors: { wins: 3 }, compare: { wins: 3 }, sort: { wins: 2 }, puzzle: { wins: 1 },
    logic: { wins: 3 }, phonics: { wins: 3 }, feelings: { wins: 3 }, trace: { wins: 1 }, coloring: { wins: 1 },
    story: { wins: 1 }, routine: { wins: 1 }, music: { wins: 1 },
    animals: { taps: 6 }, vehicles: { taps: 6 }, abc: { taps: 6 },
  };
  const STEPS_PER_DAY = 4;
  const CORE = ["abc", "trace", "story", "count", "compare", "puzzle", "sort", "animals", "vehicles", "colors", "coloring", "music", "routine"];
  const exists = g => CORE.includes(g) ? !!$(g) : !!GAMES[g];   // games added later join the path automatically
  const areaOf = g => AREAS.find(a => a.games.includes(g));

  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const lastDays = n => [...Array(n).keys()].map(i => { const d = new Date(); d.setDate(d.getDate() - i); return dayKey(d); });

  /* ---------- Activity log: profile.log[day] = { games: { count: 4, … }, minutes: 12 } ---------- */
  function logOf(p, day = dayKey()) {
    p.log = p.log || {};
    return (p.log[day] = p.log[day] || { games: {}, minutes: 0 });
  }
  function playsThisWeek(p, game) {
    return lastDays(7).reduce((n, d) => n + ((p.log && p.log[d] && p.log[d].games[game]) || 0), 0);
  }
  // Minutes of play, counted while a game screen is on screen
  setInterval(() => {
    if (!profile || document.hidden || ["home", "profiles", "parents", "voices"].includes(current)) return;
    updateProgress(p => { logOf(p).minutes++; });
  }, 60000);

  /* ---------- Today's path ---------- */
  function todayPath(p) {
    if (p.path && p.path.date === dayKey()) return p.path;
    const shuffleTies = arr => arr.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const areas = shuffleTies(AREAS.map(a => ({ ...a, games: a.games.filter(exists) })).filter(a => a.games.length))
      .map(a => ({ a, n: a.games.reduce((s, g) => s + playsThisWeek(p, g), 0) }))
      .sort((x, y) => x.n - y.n)
      .slice(0, STEPS_PER_DAY)
      .map(x => x.a);
    const steps = areas.map(a => {
      const game = shuffleTies(a.games).sort((x, y) => playsThisWeek(p, x) - playsThisWeek(p, y))[0];
      const goal = GOALS[game] || { wins: 1 };
      return { game, area: a.id, kind: goal.taps ? "taps" : "wins", need: goal.taps || goal.wins, have: 0, done: false };
    });
    p.path = { date: dayKey(), steps, bonusGiven: false };
    saveProfiles();
    return p.path;
  }
  const nextStep = path => path.steps.find(s => !s.done);

  /** A game reports progress: kind "wins" (right answer / finished) or "taps" (explored something). */
  function note(screen, kind) {
    if (!profile || ["voices", "parents", "home", "profiles"].includes(screen)) return;
    let finishedStep = null, allDone = false;
    updateProgress(p => {
      const games = logOf(p).games;
      games[screen] = (games[screen] || 0) + 1;
      const path = todayPath(p);
      const step = path.steps.find(s => !s.done && s.game === screen && s.kind === kind);
      if (!step) return;
      step.have++;
      if (step.have >= step.need) {
        step.done = true;
        finishedStep = step;
        if (path.steps.every(s => s.done) && !path.bonusGiven) { path.bonusGiven = true; allDone = true; }
      }
    });
    if (finishedStep) setTimeout(() => stepFinished(allDone), 1800);   // after the praise has been said
  }

  function stepFinished(allDone) {
    if (!profile) return;
    if (allDone) {
      if (window.Rewards) Rewards.addBonus();
      Mit.popup({ mood: "cheer", text: ["Hôm nay bé học xong rồi! Bé được thêm một món quà 🎁", "All done for today! Here's a bonus gift 🎁"], ms: 4000,
        action: window.Rewards ? { label: ["🎁 Mở quà", "🎁 Open gift"], run: () => go("rewards") } : null });
      speak("Hôm nay bé học xong rồi! Bé được thêm một món quà!", "All done for today! You get a bonus gift!");
      return;
    }
    const next = nextStep(todayPath(profile));
    const [vi, en] = titleOf(next.game);
    Mit.popup({ mood: "happy", text: ["Xong rồi! Mình chơi tiếp nhé?", "Done! Shall we play the next one?"], ms: 4000,
      action: { label: [`▶ ${vi}`, `▶ ${en}`], run: () => go(next.game) } });
  }

  // Right answers / finished activities come through praise()
  const plainPraise = praise;
  praise = function (...args) { plainPraise(...args); note(current, "wins"); };
  // Exploring: hearing an animal or vehicle, opening a letter or number
  const wrapTap = name => { const f = window[name]; window[name] = function (...a) { f.apply(this, a); note(current, "taps"); }; };
  ["playAnimal", "playVehicle", "openSpot"].forEach(wrapTap);

  /* ---------- Home screen: Mít + today's path + "Play next" + gifts ---------- */
  addStyle(`
    #home.active { display: flex; flex-direction: column; }
    .hero { display: flex; align-items: center; gap: 14px; background: var(--card); border-radius: 28px; box-shadow: var(--shadow);
      padding: 8px 16px; max-width: 1100px; width: 100%; margin: 0 auto 12px; flex-shrink: 0; }
    .hero-mit { width: 84px; height: 84px; flex-shrink: 0; cursor: pointer; background: none; padding: 0; }
    .hero-mit.talking { animation: bounce .6s; }
    .hero-main { flex: 1; min-width: 0; }
    .hero-hi { font-size: 20px; font-weight: 800; }
    .hero-hi small { display: block; font-size: 14px; color: var(--muted); font-weight: 600; }
    .path { display: flex; align-items: center; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
    .path .node { position: relative; width: 50px; height: 50px; border-radius: 50%; background: #f6f0e2; font-size: 26px; line-height: 1;
      display: grid; place-items: center; }
    .path .node.done { background: #d9f7de; }
    .path .node.done::after { content: "✓"; position: absolute; right: -4px; bottom: -4px; width: 22px; height: 22px; border-radius: 50%;
      background: #2fb36a; color: #fff; font-size: 14px; font-weight: 800; display: grid; place-items: center; }
    .path .node.next { outline: 4px solid var(--c3); animation: pulse 1.3s ease-in-out infinite; }
    .path .line { width: 14px; height: 4px; border-radius: 2px; background: #e5dccb; }
    .hero-go { background: var(--c4); border-radius: 24px; padding: 14px 22px; font-size: 24px; font-weight: 800; white-space: nowrap;
      box-shadow: 0 6px 0 rgba(59,47,74,.18); flex-shrink: 0; }
    .hero-go:active { transform: translateY(4px); box-shadow: 0 2px 0 rgba(59,47,74,.18); }
    .hero-gift { position: relative; width: 64px; height: 64px; border-radius: 50%; background: var(--c3); font-size: 32px;
      box-shadow: var(--shadow); flex-shrink: 0; }
    .hero-gift .badge { position: absolute; top: -6px; right: -6px; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 12px;
      background: var(--c1); color: #fff; font-size: 14px; font-weight: 800; display: grid; place-items: center; }
    .hero-gift .badge:empty { display: none; }
    @media (max-width: 600px) {
      .hero { flex-wrap: wrap; gap: 8px; padding: 8px 12px; }
      .hero-mit { width: 60px; height: 60px; }
      .hero-go { flex: 1; font-size: 20px; padding: 10px 14px; }
      .path .node { width: 40px; height: 40px; font-size: 22px; }
    }
    @media (orientation: landscape) and (max-height: 500px) {
      .hero { padding: 4px 12px; margin-bottom: 6px; gap: 10px; }
      .hero-mit { width: 50px; height: 50px; }
      .hero-hi { font-size: 16px; } .hero-hi small { display: none; }
      .path { margin-top: 2px; } .path .node { width: 34px; height: 34px; font-size: 19px; } .path .line { width: 8px; }
      .hero-go { font-size: 18px; padding: 8px 16px; }
      .hero-gift { width: 46px; height: 46px; font-size: 24px; }
    }
  `);

  const hero = document.createElement("div");
  hero.className = "hero";
  hero.innerHTML = `
    <button class="hero-mit" aria-label="Mít"></button>
    <div class="hero-main"><div class="hero-hi"></div><div class="path"></div></div>
    <button class="hero-go"></button>
    <button class="hero-gift hide" aria-label="Quà"><span>🎁</span><span class="badge"></span></button>`;
  $("home").prepend(hero);

  const emojiOf = g => { const t = document.querySelector(`.tile[data-go="${g}"] .ico`); return t ? t.textContent : "⭐"; };

  function renderHero() {
    if (!profile) { hero.classList.add("hide"); return; }
    hero.classList.remove("hide");
    const path = todayPath(profile);
    const next = nextStep(path);
    hero.querySelector(".hero-mit").innerHTML = Mit.svg("happy", { hat: Mit.currentHat() });
    const done = path.steps.filter(s => s.done).length;
    const hi = hero.querySelector(".hero-hi");
    hi.textContent = next
      ? tr(`Chào ${profile.name}! Hôm nay mình chơi ${STEPS_PER_DAY} trò nhé`, `Hi ${profile.name}! Let's play ${STEPS_PER_DAY} games today`)
      : tr(`${profile.name} giỏi quá! Hôm nay học xong rồi 🎉`, `Great job, ${profile.name}! All done today 🎉`);
    const sm = document.createElement("small");
    sm.textContent = tr(`Đã xong ${done}/${path.steps.length}`, `${done} of ${path.steps.length} done`);
    hi.appendChild(sm);

    const nodes = hero.querySelector(".path");
    nodes.innerHTML = "";
    path.steps.forEach((s, i) => {
      if (i) { const l = document.createElement("span"); l.className = "line"; nodes.appendChild(l); }
      const n = document.createElement("button");
      n.className = "node" + (s.done ? " done" : "") + (s === next ? " next" : "");
      n.textContent = emojiOf(s.game);
      n.setAttribute("aria-label", tr(...titleOf(s.game)));
      n.addEventListener("click", () => { sfx.tap(); go(s.game); speak(...titleOf(s.game)); });
      nodes.appendChild(n);
    });

    const goBtn = hero.querySelector(".hero-go");
    goBtn.textContent = next ? tr("▶ Chơi tiếp", "▶ Play next") : tr("▶ Chơi thêm", "▶ Play more");
    goBtn.onclick = () => {
      sfx.tap();
      const g = next ? next.game : path.steps[rand(path.steps.length)].game;
      go(g);
      speak(...titleOf(g));
    };

    const gift = hero.querySelector(".hero-gift");
    gift.classList.toggle("hide", !window.Rewards);
    if (window.Rewards) {
      const n = Rewards.available();
      gift.querySelector(".badge").textContent = n > 0 ? n : "";
      gift.onclick = () => { sfx.tap(); go("rewards"); };
    }
  }

  // Tapping Mít: a friendly line
  const LINES = [
    ["Tớ là Mít đây! Mình cùng học nhé!", "I'm Mit! Let's learn together!"],
    ["Bé bấm nút xanh để chơi tiếp nhé!", "Tap the green button to play!"],
    ["Gừ gừ! Tớ là hổ con đó!", "Grrr! I'm a little tiger!"],
    ["Bé chăm quá, tớ thích bé lắm!", "You work so hard, I like you a lot!"],
  ];
  hero.querySelector(".hero-mit").addEventListener("click", () => {
    const m = hero.querySelector(".hero-mit");
    const [vi, en] = LINES[rand(LINES.length)];
    m.innerHTML = Mit.svg("talk", { hat: Mit.currentHat() });
    m.classList.add("talking");
    speak(vi, en, () => { m.classList.remove("talking"); m.innerHTML = Mit.svg("happy", { hat: Mit.currentHat() }); });
  });

  const plainGo = go;
  go = function (screen) { plainGo(screen); if (screen === "home") renderHero(); };
  if (current === "home") renderHero();

  window.Path = { AREAS, note, todayPath, logOf, dayKey, lastDays, areaOf, refresh: () => { if (current === "home") renderHero(); } };
})();
