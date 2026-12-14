/* 🧠 Tư duy — Thinking games
   - Quy luật (patterns): 🍎🍌🍎🍌 … what comes next? AB → AAB → ABB → ABC as the child improves.
   - Lật thẻ (memory): find the pairs, 3 → 4 → 6 pairs.
   - Thứ tự (order): tap things in the right order (small → big, egg → chicken, morning → night, 1 → 5). */
(() => {
  const TABS = [
    { id: "pattern", e: "🔁", vi: "Quy luật", en: "Patterns" },
    { id: "memory", e: "🃏", vi: "Lật thẻ", en: "Memory" },
    { id: "order", e: "🔢", vi: "Thứ tự", en: "Order" },
  ];
  const PATTERN_SETS = [["🍎", "🍌", "🍇"], ["🐶", "🐱", "🐰"], ["⭐", "🌙", "☀️"], ["🔴", "🔵", "🟡"], ["🚗", "🚌", "🚲"], ["🌸", "🍀", "🍄"], ["🐟", "🐢", "🦀"]];
  const PATTERNS = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]];   // AB, AAB, ABB, ABC
  const MEMORY_PICS = ["🐶", "🐱", "🦁", "🐸", "🐵", "🐼", "🦊", "🐷", "🐮", "🐰", "🐯", "🐨"];
  // [items in the right order, Vietnamese, English]; sizes = same picture growing
  const ORDERS = [
    [["🥚", "🐣", "🐥", "🐔"], "Từ quả trứng đến gà mẹ", "From egg to hen"],
    [["🌱", "🌿", "🪴", "🌳"], "Từ hạt mầm đến cây to", "From a sprout to a big tree"],
    [["🌅", "☀️", "🌇", "🌙"], "Từ sáng đến tối", "From morning to night"],
    [["🐛", "🦋"], "Sâu thành bướm", "Caterpillar to butterfly"],
    [["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"], "Đếm từ 1 đến 5", "Count from 1 to 5"],
    [["👶", "🧒", "🧑", "🧓"], "Từ em bé đến ông bà", "From baby to grandparent"],
  ];
  const SIZE_PICS = ["🍎", "🐘", "⭐", "🎈", "🐟", "🌸", "🚗"];

  let tab = TABS[0];
  let question = ["", ""];
  let lastSet = null, lastOrder = null, locked = false;
  const wins = id => (profile && profile.stats.logic && profile.stats.logic[id]) || 0;
  const addLogicWin = id => updateProgress(p => { p.stats.logic = p.stats.logic || {}; p.stats.logic[id] = (p.stats.logic[id] || 0) + 1; });

  addStyle(`
    .lg-body { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 6px; }
    .lg-row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; }
    .lg-cell { width: min(86px, 12vw); height: min(86px, 12vw); border-radius: 20px; background: var(--card); box-shadow: var(--shadow);
      display: grid; place-items: center; font-size: min(52px, 7.5vw); line-height: 1; }
    .lg-cell.q { background: #fff3c4; outline: 4px dashed var(--c3); font-weight: 800; color: var(--muted); }
    .lg-choice { width: min(104px, 15vw); height: min(104px, 15vw); border-radius: 24px; background: var(--card); box-shadow: 0 6px 0 rgba(59,47,74,.18);
      font-size: min(62px, 9vw); line-height: 1; }
    .lg-cards { display: grid; gap: 10px; }
    .lg-card { width: min(100px, 18vw, 17vh); aspect-ratio: 3 / 4; border-radius: 18px; font-size: min(52px, 9vw, 9vh); line-height: 1;
      background: linear-gradient(135deg, var(--c2), #a78bfa); box-shadow: var(--shadow); color: transparent; transition: transform .25s; }
    .lg-card.open, .lg-card.found { background: var(--card); color: inherit; transform: rotateY(180deg) scaleX(-1); }
    .lg-card.found { opacity: .55; }
    .lg-slots { display: flex; gap: 10px; }
    .lg-slot { width: min(92px, 14vw); height: min(92px, 14vw); border-radius: 20px; border: 4px dashed #d9ccb4; display: grid; place-items: center; line-height: 1; }
    .lg-slot.filled { border-style: solid; border-color: #7bd88f; background: #fff; }
    .lg-item { min-width: min(92px, 14vw); height: min(92px, 14vw); border-radius: 20px; background: var(--card); box-shadow: var(--shadow); line-height: 1; display: grid; place-items: center; }
    .lg-item.used { visibility: hidden; }
    @media (orientation: landscape) and (max-height: 500px) {
      .lg-body { gap: 10px; }
      .lg-cell { width: 11vh; height: 11vh; font-size: 7vh; } .lg-choice { width: 16vh; height: 16vh; font-size: 10vh; }
      .lg-card { width: min(70px, 13vh); } .lg-slot, .lg-item { width: 15vh; height: 15vh; min-width: 15vh; }
    }
  `);

  addScreen("logic", `
    <div class="tabs" id="lgTabs"></div>
    <div class="prompt-row">
      <button class="round speak-btn" id="lgSpeak" aria-label="Đọc lại">🔊</button>
      <div class="prompt" id="lgPrompt"></div>
    </div>
    <div class="lg-body" id="lgBody"></div>`);
  $("lgSpeak").addEventListener("click", () => { animate($("lgSpeak"), "bounce"); askQuestion("lgSpeak", ...question); });
  function ask(vi, en) { question = [vi, en]; label($("lgPrompt"), vi, en); askQuestion("lgSpeak", vi, en); }

  function start() {
    renderTabs($("lgTabs"), TABS, tab, t => { tab = t; start(); });
    locked = false;
    $("lgBody").innerHTML = "";
    ({ pattern, memory, order })[tab.id]();
  }
  const done = (id, vi = "", en = "") => { addLogicWin(id); addWin("logic"); nextRoundAfterPraise("logic", start, vi, en); };

  /* ---------- 🔁 Patterns ---------- */
  function pattern() {
    const level = Math.min(PATTERNS.length - 1, Math.floor(wins("pattern") / 3));   // harder every 3 right answers
    const pat = PATTERNS[rand(level + 1)];
    const set = pickFresh(PATTERN_SETS, lastSet);
    lastSet = set;
    const shown = 6;
    const seq = [...Array(shown + 1).keys()].map(i => set[pat[i % pat.length]]);
    const answer = seq[shown];
    ask("Tiếp theo là hình nào?", "What comes next?");
    const row = document.createElement("div");
    row.className = "lg-row";
    seq.slice(0, shown).forEach(e => { const c = document.createElement("div"); c.className = "lg-cell"; c.textContent = e; row.appendChild(c); });
    const q = document.createElement("div");
    q.className = "lg-cell q";
    q.textContent = "?";
    row.appendChild(q);
    const choices = document.createElement("div");
    choices.className = "lg-row";
    shuffle([...new Set([...set])]).forEach(e => {
      const b = document.createElement("button");
      b.className = "lg-choice";
      b.textContent = e;
      b.addEventListener("click", () => {
        if (locked) return;
        if (e === answer) {
          locked = true;
          q.textContent = e; q.classList.remove("q"); animate(q, "bounce");
          done("pattern");
        } else { sfx.oops(); animate(b, "shake"); speak("Nhìn lại quy luật nhé!", "Look at the pattern again!"); }
      });
      choices.appendChild(b);
    });
    $("lgBody").append(row, choices);
  }

  /* ---------- 🃏 Memory ---------- */
  function memory() {
    const w = wins("memory");
    const pairs = w < 2 ? 3 : w < 5 ? 4 : 6;
    const cols = pairs === 3 ? 3 : 4;
    const pics = shuffle([...MEMORY_PICS]).slice(0, pairs);
    const deck = shuffle([...pics, ...pics]);
    ask("Lật thẻ tìm hai hình giống nhau nhé!", "Flip the cards and find the pairs!");
    const grid = document.createElement("div");
    grid.className = "lg-cards";
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    let open = [], found = 0;
    deck.forEach(e => {
      const c = document.createElement("button");
      c.className = "lg-card";
      c.textContent = e;
      c.setAttribute("aria-label", tr("Thẻ úp", "Card"));
      c.addEventListener("click", () => {
        if (locked || c.classList.contains("open") || c.classList.contains("found") || open.length === 2) return;
        c.classList.add("open"); sfx.tap();
        open.push(c);
        if (open.length < 2) return;
        const [a, b] = open;
        if (a.textContent === b.textContent) {
          setTimeout(() => {
            a.classList.add("found"); b.classList.add("found"); sfx.pop(); open = [];
            if (++found === pairs) { locked = true; done("memory", "Bé tìm được hết các cặp rồi.", "You found all the pairs."); }
          }, 350);
        } else {
          setTimeout(() => { a.classList.remove("open"); b.classList.remove("open"); open = []; }, 900);
        }
      });
      grid.appendChild(c);
    });
    $("lgBody").appendChild(grid);
  }

  /* ---------- 🔢 Order ---------- */
  function order() {
    let items, vi, en, sizes = null;
    if (Math.random() < 0.35) {
      // Same picture in growing sizes
      const e = SIZE_PICS[rand(SIZE_PICS.length)];
      const n = wins("order") < 3 ? 3 : 4;
      sizes = [...Array(n).keys()].map(i => 26 + i * (n === 3 ? 20 : 14));
      items = sizes.map(() => e);
      vi = "Chạm từ nhỏ đến to nhé!"; en = "Tap from smallest to biggest!";
    } else {
      const o = pickFresh(ORDERS, lastOrder);
      lastOrder = o;
      items = o[0];
      vi = `${o[1]}. Chạm theo đúng thứ tự nhé!`; en = `${o[2]}. Tap them in order!`;
    }
    ask(vi, en);
    const slots = document.createElement("div");
    slots.className = "lg-slots";
    const slotEls = items.map(() => { const s = document.createElement("div"); s.className = "lg-slot"; slots.appendChild(s); return s; });
    const row = document.createElement("div");
    row.className = "lg-row";
    let nextIdx = 0;
    shuffle(items.map((e, i) => ({ e, i }))).forEach(({ e, i }) => {
      const b = document.createElement("button");
      b.className = "lg-item";
      b.textContent = e;
      b.style.fontSize = sizes ? sizes[i] + "px" : "min(54px, 8vw)";
      b.addEventListener("click", () => {
        if (locked || b.classList.contains("used")) return;
        if (i !== nextIdx) { sfx.oops(); animate(b, "shake"); speak("Chưa đúng thứ tự, thử lại nhé!", "Not that one yet, try again!"); return; }
        b.classList.add("used");
        const s = slotEls[nextIdx];
        s.textContent = e; s.style.fontSize = b.style.fontSize; s.classList.add("filled"); animate(s, "bounce"); sfx.pop();
        if (++nextIdx === items.length) { locked = true; done("order"); }
      });
      row.appendChild(b);
    });
    $("lgBody").append(slots, row);
  }

  GAMES.logic = { title: ["Tư duy", "Thinking"], start, ownIntro: true };
})();
