/* ⚖️ So sánh — More or less
   Two groups of things: "Which side has more?" / "Which side has fewer?".
   Things are laid out 5 per row so they're easy to count. After 5 right answers
   in total, counts go up to 10 and "the same" (=) answers start to appear. */
(() => {
  let question = ["", ""];
  let locked = false;
  let lastAsk = null;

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
    @media (max-width: 600px) {
      .cp-body { gap: 6px; }
      .cp-side { padding: 6px; border-radius: 20px; min-width: 0; }
      .cp-grid { font-size: 4.6vw; gap: 2px 3px; }
      .cp-eq { width: 54px; height: 54px; font-size: 30px; }
    }
  `);

  addScreen("compare", `
    <div class="prompt-row">
      <button class="round speak-btn" id="cpSpeak" aria-label="Đọc lại câu hỏi">🔊</button>
      <div class="prompt" id="cpPrompt"></div>
    </div>
    <div class="cp-body" id="cpBody"></div>`);

  $("cpSpeak").addEventListener("click", () => { animate($("cpSpeak"), "bounce"); askQuestion("cpSpeak", ...question); });

  const wins = () => (profile && profile.stats.wins.compare) || 0;
  const N = n => capFirst(NUM_VI[n]);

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
        nextRoundAfterPraise("compare", newRound, vi, en);
      } else {
        sfx.oops();
        animate(pick === "left" ? L : pick === "right" ? R : mid, "shake");
        say([{ vi: "Đếm lại xem nào!", en: "Let's count again!" }]);
      }
    }
  }

  GAMES.compare = { title: ["So sánh", "More or less"], start: newRound, ownIntro: true };
})();
