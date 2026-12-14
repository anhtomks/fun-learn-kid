/* ⚖️ Toán vui — Math fun
   - Nhiều / ít: two groups of things, "Which side has more / fewer?" (5 per row so they're easy
     to count). After 5 right answers counts go up to 10 and "the same" (=) answers appear.
   - Dài / ngắn, Cao / thấp: which one is longer / taller (or shorter)?
   - Nặng / nhẹ: which is heavier / lighter? The seesaw tips toward the heavy side.
   - Phép cộng: 🍎🍎 + 🍎 = ? (sums up to 5, then up to 10). */
(() => {
  let question = ["", ""];
  let locked = false;
  let lastAsk = null;
  const TABS = [
    { id: "more", e: "⚖️", vi: "Nhiều / ít", en: "More / fewer" },
    { id: "long", e: "📏", vi: "Dài / ngắn", en: "Long / short" },
    { id: "tall", e: "🏙️", vi: "Cao / thấp", en: "Tall / short" },
    { id: "heavy", e: "🏋️", vi: "Nặng / nhẹ", en: "Heavy / light" },
    { id: "add", e: "➕", vi: "Phép cộng", en: "Adding" },
  ];
  let tab = TABS[0];

  addStyle(`
    .cp-body { flex: 1; min-height: 0; display: flex; align-items: stretch; justify-content: center; gap: 14px; padding: 4px 4px 10px; }
    .cp-side { flex: 1; max-width: 400px; background: var(--card); border-radius: 28px; box-shadow: var(--shadow);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 14px; }
    .cp-side:active { transform: translateY(4px); }
    .cp-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px 8px; font-size: clamp(30px, 5.4vw, 52px); line-height: 1.15; }
    .cp-count { font-size: 44px; font-weight: 800; min-height: 1.1em; color: var(--c2); }
    .cp-side.right { outline: 6px solid #7bd88f; }
    .cp-mid { display: flex; flex-direction: column; justify-content: center; }
    .cp-eq { width: 84px; height: 84px; border-radius: 50%; font-size: 44px; font-weight: 800; background: var(--c3); box-shadow: var(--shadow); }
    .cp-sign { font-size: 56px; font-weight: 800; text-align: center; min-height: 1.1em; }
    .cp-body.col { flex-direction: column; align-items: center; justify-content: center; }
    .cp-opts { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 16px; width: 100%; max-width: 820px; margin: 0 auto; }
    .cp-opts.row { flex-direction: row; align-items: flex-end; justify-content: center; gap: 60px; }
    .cp-opt { background: var(--card); border-radius: 24px; box-shadow: var(--shadow); padding: 14px; display: flex; align-items: center; }
    .cp-opt.right { outline: 6px solid #7bd88f; }
    .cp-bar { height: 34px; border-radius: 17px; display: flex; justify-content: flex-end; align-items: center; font-size: 40px; line-height: 1; }
    .cp-tower { display: flex; flex-direction: column-reverse; align-items: center; gap: 3px; padding: 10px 16px; }
    .cp-tower i { width: 64px; height: min(34px, 6vh); border-radius: 8px; }
    .cp-tower b { font-size: min(40px, 7vh); line-height: 1; }
    .cp-saw { position: relative; width: min(640px, 92%); height: min(260px, 42vh); margin: 0 auto; }
    .cp-plank { position: absolute; left: 0; right: 0; bottom: 34%; height: 14px; border-radius: 7px; background: #b07a4a; transition: transform .7s cubic-bezier(.3,1.4,.5,1); }
    .cp-plank button { position: absolute; bottom: 10px; width: min(130px, 22vh); aspect-ratio: 1; border-radius: 26px; background: var(--card); box-shadow: var(--shadow);
      font-size: min(80px, 13vh); line-height: 1; }
    .cp-plank button:first-child { left: 4%; } .cp-plank button:last-child { right: 4%; }
    .cp-plank button.right { outline: 6px solid #7bd88f; }
    .cp-base { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: 90px; height: 34%;
      background: #8f84a0; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
    .cp-sum { display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; font-size: min(46px, 8vh); line-height: 1.1; }
    .cp-sum .grp { display: grid; grid-template-columns: repeat(5, auto); gap: 2px 6px; background: var(--card); border-radius: 20px; padding: 10px 14px; box-shadow: var(--shadow); }
    .cp-sum .op { font-size: min(56px, 9vh); font-weight: 800; color: var(--c2); }
    .cp-sum .ans { min-width: 1.6em; text-align: center; font-weight: 800; background: #fff3c4; border-radius: 16px; outline: 4px dashed var(--c3); padding: 6px; }
    .cp-nums { display: flex; gap: 16px; justify-content: center; margin-top: 14px; }
    .cp-nums button { width: min(96px, 15vh); height: min(96px, 15vh); border-radius: 24px; font-size: min(54px, 9vh); font-weight: 800; color: #fff; box-shadow: 0 6px 0 rgba(59,47,74,.18); }
    @media (max-width: 600px) {
      .cp-body { gap: 6px; }
      .cp-side { padding: 6px; border-radius: 20px; min-width: 0; }
      .cp-grid { font-size: 4.6vw; gap: 2px 3px; }
      .cp-eq { width: 54px; height: 54px; font-size: 30px; }
    }
  `);

  addScreen("compare", `
    <div class="tabs" id="cpTabs"></div>
    <div class="prompt-row">
      <button class="round speak-btn" id="cpSpeak" aria-label="Đọc lại câu hỏi">🔊</button>
      <div class="prompt" id="cpPrompt"></div>
    </div>
    <div class="cp-body" id="cpBody"></div>`);

  $("cpSpeak").addEventListener("click", () => { animate($("cpSpeak"), "bounce"); askQuestion("cpSpeak", ...question); });

  const wins = () => (profile && profile.stats.wins.compare) || 0;
  const N = n => capFirst(NUM_VI[n]);

  function start() {
    renderTabs($("cpTabs"), TABS, tab, t => { tab = t; start(); });
    locked = false;
    $("cpBody").innerHTML = "";
    $("cpBody").classList.toggle("col", tab.id !== "more");   // only "more / fewer" is two sides next to each other
    ({ more: newRound, long: longShort, tall: tallShort, heavy: heavyLight, add: adding })[tab.id]();
  }
  function ask(vi, en) { question = [vi, en]; label($("cpPrompt"), vi, en); askQuestion("cpSpeak", vi, en); }

  function newRound() {
    locked = false;
    const hard = wins() >= 5;
    const max = hard ? 10 : 5;
    // Sometimes both sides are equal (only once the child is doing well)
    let a, b;
    if (hard && Math.random() < 0.2) { a = b = 1 + rand(max); }
    else {
      const minGap = hard ? 1 : 2;
      do { a = 1 + rand(max); b = 1 + rand(max); } while (Math.abs(a - b) < minGap);
    }
    const ask = pickFresh(["more", "fewer"], lastAsk);
    lastAsk = ask;
    question = ask === "more"
      ? ["Bên nào nhiều hơn?", "Which side has more?"]
      : ["Bên nào ít hơn?", "Which side has fewer?"];
    label($("cpPrompt"), ...question);
    askQuestion("cpSpeak", ...question);

    const things = shuffle([...THINGS]).slice(0, 2);
    const body = $("cpBody");
    body.innerHTML = "";
    const side = (n, thing, which) => {
      const el = document.createElement("button");
      el.className = "cp-side";
      el.setAttribute("aria-label", `${which}: ${n} ${thing.en}`);
      el.innerHTML = `<div class="cp-grid"></div><div class="cp-count"></div>`;
      const g = el.querySelector(".cp-grid");
      for (let k = 0; k < n; k++) { const s = document.createElement("span"); s.textContent = thing.e; g.appendChild(s); }
      return el;
    };
    const L = side(a, things[0], "left"), R = side(b, things[1], "right");
    const mid = document.createElement("div");
    mid.className = "cp-mid";
    mid.innerHTML = `<div class="cp-sign" id="cpSign"></div>`;
    if (hard) {
      const eq = document.createElement("button");
      eq.className = "cp-eq";
      eq.textContent = "=";
      eq.setAttribute("aria-label", "Bằng nhau / The same");
      eq.addEventListener("click", () => answer("same"));
      mid.appendChild(eq);
    }
    L.addEventListener("click", () => answer("left"));
    R.addEventListener("click", () => answer("right"));
    body.append(L, mid, R);

    const correct = a === b ? "same" : (ask === "more") === (a > b) ? "left" : "right";

    function reveal() {
      L.querySelector(".cp-count").textContent = a;
      R.querySelector(".cp-count").textContent = b;
      $("cpSign").textContent = a > b ? ">" : a < b ? "<" : "=";
    }

    function answer(pick) {
      if (locked) return;
      if (pick === correct) {
        locked = true;
        reveal();
        (pick === "left" ? L : pick === "right" ? R : mid).classList.add("right");
        addWin("compare");
        const big = Math.max(a, b), small = Math.min(a, b);
        const [vi, en] = a === b
          ? [`Hai bên đều có ${NUM_VI[a]}.`, `Both sides have ${NUM_EN[a]}.`]
          : ask === "more"
            ? [`${N(big)} nhiều hơn ${NUM_VI[small]}.`, `${capFirst(NUM_EN[big])} is more than ${NUM_EN[small]}.`]
            : [`${N(small)} ít hơn ${NUM_VI[big]}.`, `${capFirst(NUM_EN[small])} is fewer than ${NUM_EN[big]}.`];
        nextRoundAfterPraise("compare", start, vi, en);
      } else {
        sfx.oops();
        animate(pick === "left" ? L : pick === "right" ? R : mid, "shake");
        say([{ vi: "Đếm lại xem nào!", en: "Let's count again!" }]);
      }
    }
  }

  /* ---------- 📏 Long / short and 🏙️ tall / short ---------- */
  const LONG_THINGS = [
    { e: "🐍", color: "#7bd88f" }, { e: "✏️", color: "#ffd23f" }, { e: "🚂", color: "#5ec8f2" }, { e: "🐛", color: "#b5e48c" },
  ];
  const BLOCK_COLORS = ["#ff7a7a", "#5ec8f2", "#ffc93c", "#7bd88f", "#c39bff", "#ff9f5a", "#ff7ac6"];

  /** Two (or more) options; the right one is the biggest or the smallest by `size`. */
  function pickSizes(min, max, gap) {
    let a, b;
    do { a = min + rand(max - min + 1); b = min + rand(max - min + 1); } while (Math.abs(a - b) < gap);
    return [a, b];
  }
  function answerTwo(options, rightIndex, sayRight, sayWrong) {
    options.forEach((el, i) => el.addEventListener("click", () => {
      if (locked) return;
      if (i === rightIndex) { locked = true; el.classList.add("right"); addWin("compare"); nextRoundAfterPraise("compare", start, ...sayRight); }
      else { sfx.oops(); animate(el, "shake"); say([{ vi: sayWrong[0], en: sayWrong[1] }, { vi: RETRY[0], en: RETRY[1], key: "retry" }]); }
    }));
  }

  function longShort() {
    const longer = Math.random() < 0.5;
    ask(longer ? "Cái nào dài hơn?" : "Cái nào ngắn hơn?", longer ? "Which one is longer?" : "Which one is shorter?");
    const thing = LONG_THINGS[rand(LONG_THINGS.length)];
    const sizes = pickSizes(30, 96, 25);
    const box = document.createElement("div");
    box.className = "cp-opts";
    const opts = sizes.map(w => {
      const b = document.createElement("button");
      b.className = "cp-opt";
      b.innerHTML = `<div class="cp-bar" style="width:${w}%;background:${thing.color}"><span></span></div>`;
      b.querySelector("span").textContent = thing.e;
      box.appendChild(b);
      return b;
    });
    $("cpBody").appendChild(box);
    const right = (sizes[0] > sizes[1]) === longer ? 0 : 1;
    answerTwo(opts, right, longer ? ["Cái này dài hơn.", "This one is longer."] : ["Cái này ngắn hơn.", "This one is shorter."],
      longer ? ["Cái này ngắn hơn.", "This one is shorter."] : ["Cái này dài hơn.", "This one is longer."]);
  }

  function tallShort() {
    const taller = Math.random() < 0.5;
    ask(taller ? "Tháp nào cao hơn?" : "Tháp nào thấp hơn?", taller ? "Which tower is taller?" : "Which tower is shorter?");
    const sizes = pickSizes(2, 7, 2);
    const box = document.createElement("div");
    box.className = "cp-opts row";
    const top = ["⭐", "🚩", "🐥", "🎈"][rand(4)];
    const opts = sizes.map(n => {
      const b = document.createElement("button");
      b.className = "cp-opt cp-tower";
      b.innerHTML = [...Array(n).keys()].map(i => `<i style="background:${BLOCK_COLORS[i % BLOCK_COLORS.length]}"></i>`).join("") + `<b>${top}</b>`;
      box.appendChild(b);
      return b;
    });
    $("cpBody").appendChild(box);
    const right = (sizes[0] > sizes[1]) === taller ? 0 : 1;
    answerTwo(opts, right, taller ? ["Tháp này cao hơn.", "This tower is taller."] : ["Tháp này thấp hơn.", "This tower is shorter."],
      taller ? ["Tháp này thấp hơn.", "This tower is shorter."] : ["Tháp này cao hơn.", "This tower is taller."]);
  }

  /* ---------- 🏋️ Heavy / light ---------- */
  // [heavy, light] — [emoji, Vietnamese, English]
  const WEIGHTS = [
    [["🐘", "con voi", "an elephant"], ["🐭", "con chuột", "a mouse"]],
    [["🚚", "xe tải", "a truck"], ["🪶", "chiếc lông chim", "a feather"]],
    [["🍉", "quả dưa hấu", "a watermelon"], ["🍒", "quả anh đào", "a cherry"]],
    [["🐻", "con gấu", "a bear"], ["🐦", "con chim", "a bird"]],
    [["🐄", "con bò", "a cow"], ["🐱", "con mèo", "a cat"]],
    [["🚗", "ô tô", "a car"], ["🚲", "xe đạp", "a bike"]],
    [["🎃", "quả bí ngô", "a pumpkin"], ["🎈", "quả bóng bay", "a balloon"]],
  ];
  function heavyLight() {
    const heavier = Math.random() < 0.5;
    ask(heavier ? "Cái nào nặng hơn?" : "Cái nào nhẹ hơn?", heavier ? "Which one is heavier?" : "Which one is lighter?");
    const [heavy, light] = WEIGHTS[rand(WEIGHTS.length)];
    const heavyLeft = Math.random() < 0.5;
    const saw = document.createElement("div");
    saw.className = "cp-saw";
    saw.innerHTML = `<div class="cp-plank"><button></button><button></button></div><div class="cp-base"></div>`;
    const [left, right] = saw.querySelectorAll("button");
    (heavyLeft ? left : right).textContent = heavy[0];
    (heavyLeft ? right : left).textContent = light[0];
    $("cpBody").appendChild(saw);
    const rightBtn = (heavier === heavyLeft) ? left : right;
    [left, right].forEach(b => b.addEventListener("click", () => {
      if (locked) return;
      if (b === rightBtn) {
        locked = true;
        b.classList.add("right");
        saw.querySelector(".cp-plank").style.transform = `rotate(${heavyLeft ? -10 : 10}deg)`;   // tips toward the heavy side
        addWin("compare");
        const vi = `${capFirst(heavy[1])} nặng hơn ${light[1]}.`, en = `${capFirst(heavy[2])} is heavier than ${light[2]}.`;
        nextRoundAfterPraise("compare", start, vi, en);
      } else { sfx.oops(); animate(b, "shake"); speak(heavier ? "Cái này nhẹ hơn. Thử lại nhé!" : "Cái này nặng hơn. Thử lại nhé!", heavier ? "This one is lighter. Try again!" : "This one is heavier. Try again!"); }
    }));
  }

  /* ---------- ➕ Adding ---------- */
  function adding() {
    const done = (profile && profile.stats.addWins) || 0;
    const max = done >= 5 ? 10 : 5;
    const a = 1 + rand(max - 1), b = 1 + rand(Math.max(1, max - a));
    const sum = a + b;
    const thing = THINGS[rand(THINGS.length)];
    ask(`${N(a)} ${thing.vi} thêm ${NUM_VI[b]} ${thing.vi} là mấy ${thing.vi}?`,
        `${capFirst(NUM_EN[a])} ${a === 1 ? singular(thing.en) : thing.en} plus ${NUM_EN[b]} more makes how many?`);
    const row = document.createElement("div");
    row.className = "cp-sum";
    const grp = n => `<span class="grp">${`<span>${thing.e}</span>`.repeat(n)}</span>`;
    row.innerHTML = `${grp(a)}<span class="op">+</span>${grp(b)}<span class="op">=</span><span class="ans">?</span>`;
    const nums = document.createElement("div");
    nums.className = "cp-nums";
    const opts = new Set([sum]);
    while (opts.size < 3) { const n = sum + rand(5) - 2; if (n >= 1 && n <= 10) opts.add(n); }
    const colors = ["var(--c1)", "var(--c2)", "var(--c4)"];
    shuffle([...opts]).forEach((n, i) => {
      const btn = document.createElement("button");
      btn.textContent = n;
      btn.style.background = colors[i];
      btn.addEventListener("click", () => {
        if (locked) return;
        if (n === sum) {
          locked = true;
          row.querySelector(".ans").textContent = sum;
          updateProgress(p => { p.stats.addWins = (p.stats.addWins || 0) + 1; });
          addWin("compare");
          nextRoundAfterPraise("compare", start, `${N(a)} cộng ${NUM_VI[b]} bằng ${NUM_VI[sum]}.`, `${capFirst(NUM_EN[a])} plus ${NUM_EN[b]} is ${NUM_EN[sum]}.`);
        } else { sfx.oops(); animate(btn, "shake"); speak("Đếm lại tất cả nhé!", "Count them all again!"); }
      });
      nums.appendChild(btn);
    });
    const wrap = document.createElement("div");
    wrap.append(row, nums);
    $("cpBody").appendChild(wrap);
  }

  GAMES.compare = { title: ["Toán vui", "Math fun"], start, ownIntro: true };
})();
