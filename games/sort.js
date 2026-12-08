/* 🗂️ Phân loại — Sorting
   Drag each thing into the right basket. Every round sorts by one rule, picked at random:
   color, shape, size (big/small) or kind (animal / vehicle / food).
   Starts with 2 baskets; after 3 finished rounds most rules use 3 baskets. */
(() => {
  const SHAPES = [
    { id: "circle", vi: "hình tròn", en: "circle", svg: f => `<circle cx="50" cy="50" r="40" fill="${f}"/>` },
    { id: "square", vi: "hình vuông", en: "square", svg: f => `<rect x="12" y="12" width="76" height="76" rx="6" fill="${f}"/>` },
    { id: "triangle", vi: "hình tam giác", en: "triangle", svg: f => `<polygon points="50,8 92,88 8,88" fill="${f}"/>` },
    { id: "star", vi: "ngôi sao", en: "star", svg: f => `<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38" fill="${f}"/>` },
  ];
  const FOOD = ["🍎", "🍌", "🍓", "🍊", "🍇", "🥕", "🌽", "🥦", "🍉", "🧁", "🍦", "🥚"];
  const KINDS = [
    { id: "animal", e: "🐾", vi: "Con vật", en: "Animals", items: () => ANIMALS },
    { id: "vehicle", e: "🚦", vi: "Xe cộ", en: "Vehicles", items: () => VEHICLES },
    { id: "food", e: "🍽️", vi: "Đồ ăn", en: "Food", items: () => COLOR_OBJECTS.filter(o => FOOD.includes(o.e)).concat(
      THINGS.filter(t => ["🧁", "🍉"].includes(t.e)).map(t => ({ e: t.e, vi: t.vi, en: singular(t.en) }))) },
  ];
  const SIZE_PICS = ["🐶", "🐱", "🐻", "🍎", "⭐", "🚗", "🐟", "🌸", "⚽", "🐥"];
  const RULES = ["color", "shape", "size", "kind"];
  let lastRule = null;

  addStyle(`
    .so-area { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: 4px; overflow: auto; }
    .so-baskets { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .so-basket {
      flex: 1 1 0; min-width: 140px; max-width: 300px; min-height: 170px; border-radius: 28px;
      background: #fff; border: 5px solid #e5dccb; display: flex; flex-direction: column; align-items: center; padding: 8px;
    }
    .so-basket .lab { display: flex; align-items: center; gap: 8px; font-size: 22px; font-weight: 800; }
    .so-basket .lab svg { width: 40px; height: 40px; }
    .so-basket .in { flex: 1; width: 100%; display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; align-content: flex-start; padding-top: 6px; }
    .so-basket .in > * { transform: scale(.62); margin: -14px; }
    .so-basket.hit { animation: bounce .4s; }
    .so-tray { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; align-items: flex-end;
      background: #f6ecd8; border-radius: 24px; padding: 14px; min-height: 120px; }
    .so-item { display: grid; place-items: center; cursor: grab; line-height: 1; }
    .so-item.emo { width: 92px; height: 92px; background: #fff; border-radius: 22px; box-shadow: var(--shadow); font-size: 58px; }
    .so-item svg { width: 76px; height: 76px; pointer-events: none; }
    @media (max-width: 600px) {
      .so-basket { min-width: 96px; min-height: 140px; }
      .so-basket .lab { font-size: 16px; }
      .so-item.emo { width: 72px; height: 72px; font-size: 44px; }
      .so-item svg { width: 60px; height: 60px; }
    }
  `);

  addScreen("sort", `
    <div class="prompt-row">
      <button class="round speak-btn" id="soSpeak" aria-label="Đọc lại câu hỏi">🔊</button>
      <div class="prompt" id="soPrompt"></div>
    </div>
    <div class="so-area">
      <div class="so-baskets" id="soBaskets"></div>
      <div class="so-tray" id="soTray"></div>
    </div>`);

  let question = ["", ""];
  $("soSpeak").addEventListener("click", () => { animate($("soSpeak"), "bounce"); askQuestion("soSpeak", ...question); });

  const basketCount = () => ((profile && profile.stats.wins.sort) || 0) >= 3 ? 3 : 2;

  /** One basket = { label: Node|string, color?, vi, en } ; one item = { node, basket index, hintVi, hintEn } */
  function buildRound() {
    const rule = pickFresh(RULES, lastRule);
    lastRule = rule;
    const n = basketCount();

    if (rule === "color") {
      const colors = shuffle(GAME_COLORS.filter(c => c.en !== "white" && COLOR_OBJECTS.filter(o => o.c === c.en).length >= 2)).slice(0, n);
      return {
        q: ["Xếp đồ vật vào giỏ cùng màu nhé!", "Put each thing in the basket of the same color!"],
        baskets: colors.map(c => ({ vi: `Màu ${c.vi}`, en: capFirst(c.en), swatch: c.hex, border: c.hex })),
        items: colors.flatMap((c, b) => shuffle(COLOR_OBJECTS.filter(o => o.c === c.en)).slice(0, 2).map(o => ({
          emoji: o.e, basket: b, vi: `${capFirst(o.vi)} màu ${c.vi}.`, en: `The ${o.en} is ${c.en}.`,
        }))),
      };
    }
    if (rule === "shape") {
      const shapes = shuffle([...SHAPES]).slice(0, n);
      return {
        q: ["Xếp các hình vào đúng giỏ nhé!", "Put each shape in the right basket!"],
        baskets: shapes.map(s => ({ vi: capFirst(s.vi), en: capFirst(s.en), shape: s })),
        items: shapes.flatMap((s, b) => [0, 1].map(() => ({
          shape: s, fill: COLORS[rand(COLORS.length)].hex, basket: b, vi: `Đây là ${s.vi}.`, en: `This is a ${s.en}.`,
        }))),
      };
    }
    if (rule === "size") {
      const pics = shuffle([...SIZE_PICS]).slice(0, 3);
      return {
        q: ["Đồ to vào giỏ to, đồ nhỏ vào giỏ nhỏ!", "Big ones in the big basket, small ones in the small basket!"],
        baskets: [{ vi: "To", en: "Big", big: true }, { vi: "Nhỏ", en: "Small", big: false }],
        items: pics.flatMap(e => [
          { emoji: e, size: 1, basket: 0, vi: "Cái này to.", en: "This one is big." },
          { emoji: e, size: 0.5, basket: 1, vi: "Cái này nhỏ.", en: "This one is small." },
        ]),
      };
    }
    const kinds = shuffle([...KINDS]).slice(0, n);
    return {
      q: ["Con vật, xe cộ hay đồ ăn? Xếp vào đúng giỏ nhé!", "Animals, vehicles or food? Sort them!"],
      baskets: kinds.map(k => ({ vi: k.vi, en: k.en, icon: k.e })),
      items: kinds.flatMap((k, b) => shuffle([...k.items()]).slice(0, 2).map(x => ({
        emoji: x.e, basket: b, vi: `${capFirst(x.vi)}: ${k.vi.toLowerCase()}.`, en: `${capFirst(x.en)}: ${k.en.toLowerCase()}.`,
      }))),
    };
  }

  function start() { newRound(); }

  function newRound() {
    const round = buildRound();
    question = round.q;
    label($("soPrompt"), ...question);
    askQuestion("soSpeak", ...question);

    const box = $("soBaskets");
    box.innerHTML = "";
    const baskets = round.baskets.map((b, i) => {
      const el = document.createElement("div");
      el.className = "so-basket";
      el.dataset.i = i;
      if (b.border) el.style.borderColor = b.border;
      const lab = document.createElement("div");
      lab.className = "lab";
      if (b.swatch) lab.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${b.swatch}" stroke="#3b2f4a" stroke-width="5"/></svg>`);
      if (b.shape) lab.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 100 100">${b.shape.svg("none").replace('fill="none"', 'fill="none" stroke="#3b2f4a" stroke-width="7"')}</svg>`);
      if (b.icon) lab.insertAdjacentHTML("beforeend", `<span style="font-size:34px">${b.icon}</span>`);
      if (b.big !== undefined) lab.insertAdjacentHTML("beforeend", `<span style="font-size:${b.big ? 40 : 22}px">📦</span>`);
      const txt = document.createElement("span");
      txt.textContent = mode === "en" ? b.en : b.vi;
      lab.appendChild(txt);
      const inner = document.createElement("div");
      inner.className = "in";
      el.append(lab, inner);
      box.appendChild(el);
      return el;
    });

    const tray = $("soTray");
    tray.innerHTML = "";
    let left = round.items.length;
    shuffle(round.items).forEach(it => {
      const el = document.createElement("div");
      el.className = "so-item";
      if (it.shape) {
        el.innerHTML = `<svg viewBox="0 0 100 100">${it.shape.svg(it.fill)}</svg>`;
      } else {
        el.classList.add("emo");
        el.textContent = it.emoji;
        if (it.size) el.style.fontSize = `calc(${it.size} * 58px)`;
      }
      makeDraggable(el, {
        onDrop: (node, x, y) => {
          const z = zoneAt(baskets, x, y, 6);
          if (!z) return false;
          if (+z.dataset.i !== it.basket) {
            sfx.oops(); animate(z, "shake");
            say([{ vi: it.vi, en: it.en }, { vi: RETRY[0], en: RETRY[1], key: "retry" }]);
            return false;
          }
          node.dataset.locked = "1";
          node.style.transform = "";
          z.querySelector(".in").appendChild(node);
          animate(z, "hit");
          sfx.pop();
          if (--left === 0) {
            addWin("sort");
            nextRoundAfterPraise("sort", newRound);
          } else speak(it.vi, it.en);
          return true;
        },
      });
      tray.appendChild(el);
    });
  }

  GAMES.sort = { title: ["Phân loại", "Sorting"], start, ownIntro: true };
})();
