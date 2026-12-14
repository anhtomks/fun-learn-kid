/* 🎁 Quà của bé — Rewards
   Every 5 stars = 1 gift (stars are never spent, so the counter only goes up), plus a bonus gift
   for finishing today's path. A gift is a new sticker for the album or something for Mít to wear.
   Stored per child in profile.rewards = { opened, bonus, owned: [ids], hat: id|null }. */
(() => {
  const STARS_PER_GIFT = 5;
  const SETS = [
    { id: "zoo", e: "🦁", vi: "Vườn thú", en: "Zoo", items: ["🦁", "🐯", "🐼", "🐨", "🦒", "🦓", "🐘", "🦛", "🐒", "🦘", "🦩", "🦜"] },
    { id: "sea", e: "🐳", vi: "Đại dương", en: "Ocean", items: ["🐳", "🐬", "🦈", "🐙", "🦑", "🦀", "🐠", "🐡", "🐢", "🦭", "🦞", "🐚"] },
    { id: "sweet", e: "🍭", vi: "Bánh kẹo", en: "Sweets", items: ["🍭", "🍬", "🍩", "🍪", "🧁", "🍰", "🍦", "🍫", "🍓", "🍉", "🍒", "🍑"] },
    { id: "space", e: "🚀", vi: "Vũ trụ", en: "Space", items: ["🚀", "🛸", "🌙", "⭐", "🪐", "☄️", "🌍", "👽", "🛰️", "🌈", "☀️", "🌟"] },
  ];
  const STICKERS = SETS.flatMap(s => s.items.map((e, i) => ({ id: `${s.id}${i}`, e, set: s.id, kind: "sticker" })));
  // Things Mít can wear: where to draw them on the 200×200 head
  const WEAR = [
    { id: "crown", e: "👑", vi: "Vương miện", en: "Crown", y: 34, size: 58 },
    { id: "tophat", e: "🎩", vi: "Mũ ảo thuật", en: "Top hat", y: 36, size: 62 },
    { id: "cap", e: "🧢", vi: "Mũ lưỡi trai", en: "Cap", y: 40, size: 62 },
    { id: "grad", e: "🎓", vi: "Mũ tốt nghiệp", en: "Graduation cap", y: 38, size: 62 },
    { id: "sunhat", e: "👒", vi: "Mũ rộng vành", en: "Sun hat", y: 40, size: 70 },
    { id: "bow", e: "🎀", vi: "Nơ xinh", en: "Bow", x: 146, y: 46, size: 46 },
    { id: "flower", e: "🌸", vi: "Bông hoa", en: "Flower", x: 152, y: 44, size: 40 },
    { id: "shades", e: "🕶️", vi: "Kính râm", en: "Sunglasses", y: 122, size: 66 },
  ].map(w => ({ ...w, kind: "wear" }));
  const ALL = [...STICKERS, ...WEAR];

  const data = p => (p.rewards = p.rewards || { opened: 0, bonus: 0, owned: [], hat: null });
  const available = (p = profile) => p ? Math.max(0, Math.floor((p.stars || 0) / STARS_PER_GIFT) + data(p).bonus - data(p).opened) : 0;

  const TABS = [
    { id: "gift", e: "🎁", vi: "Mở quà", en: "Open gifts" },
    { id: "album", e: "📒", vi: "Album sticker", en: "Sticker album" },
    { id: "wear", e: "👕", vi: "Tủ đồ của Mít", en: "Mit's wardrobe" },
  ];
  let tab = TABS[0];

  addStyle(`
    .rw-body { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 6px; }
    .rw-box { font-size: min(150px, 28vh); line-height: 1; background: none; animation: rw-wiggle 1.6s ease-in-out infinite; }
    .rw-box:disabled { animation: none; filter: grayscale(1); opacity: .45; }
    @keyframes rw-wiggle { 0%, 70%, 100% { transform: rotate(0); } 75% { transform: rotate(-10deg) scale(1.05); } 85% { transform: rotate(10deg) scale(1.05); } }
    .rw-count { font-size: 24px; font-weight: 800; text-align: center; }
    .rw-count small { display: block; font-size: 16px; color: var(--muted); font-weight: 600; }
    .rw-bar { width: min(320px, 80%); height: 18px; border-radius: 10px; background: #efe6d3; overflow: hidden; }
    .rw-bar div { height: 100%; background: linear-gradient(90deg, #ffd23f, #ff9f43); }
    .rw-reveal { font-size: min(130px, 26vh); line-height: 1; animation: rw-pop .7s cubic-bezier(.3,1.6,.5,1); }
    .rw-reveal .mit { width: min(170px, 32vh); height: min(170px, 32vh); }
    @keyframes rw-pop { from { transform: scale(0) rotate(-30deg); } }
    .rw-set { width: 100%; max-width: 900px; }
    .rw-set h3 { margin: 6px 0; font-size: 19px; }
    .rw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 8px; }
    .rw-cell { aspect-ratio: 1; border-radius: 18px; background: var(--card); box-shadow: var(--shadow); display: grid; place-items: center; font-size: 40px; }
    .rw-cell.locked { background: #efe6d3; box-shadow: none; }
    .rw-cell.locked span { filter: brightness(0); opacity: .12; }
    .rw-wear { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; justify-content: center; }
    .rw-mit { width: min(220px, 40vh); height: min(220px, 40vh); }
    .rw-items { display: grid; grid-template-columns: repeat(3, 84px); gap: 10px; }
    .rw-items button { height: 84px; border-radius: 20px; background: var(--card); box-shadow: var(--shadow); font-size: 40px; }
    .rw-items button.on { background: var(--c3); outline: 4px solid var(--ink); }
    .rw-items button.locked { background: #efe6d3; box-shadow: none; }
    .rw-items button.locked span { filter: brightness(0); opacity: .12; }
    .rw-items button small { display: block; font-size: 11px; font-weight: 700; color: var(--muted); }
  `);

  addScreen("rewards", `<div class="tabs" id="rwTabs"></div><div class="rw-body" id="rwBody"></div>`);

  function start() {
    renderTabs($("rwTabs"), TABS, tab, t => { tab = t; start(); });
    const body = $("rwBody");
    body.innerHTML = "";
    if (!profile) return;
    ({ gift: giftTab, album: albumTab, wear: wearTab })[tab.id](body);
  }

  /* ---------- 🎁 Open gifts ---------- */
  function giftTab(body) {
    const n = available();
    const box = document.createElement("button");
    box.className = "rw-box";
    box.textContent = "🎁";
    box.disabled = n === 0;
    box.setAttribute("aria-label", tr("Mở quà", "Open gift"));
    const count = document.createElement("div");
    count.className = "rw-count";
    const toNext = STARS_PER_GIFT - ((profile.stars || 0) % STARS_PER_GIFT);
    count.textContent = n ? tr(`Bé có ${n} món quà! Chạm để mở nhé`, `You have ${n} gift${n > 1 ? "s" : ""}! Tap to open`)
                          : tr("Học thêm để nhận quà nhé!", "Keep learning to earn gifts!");
    const sm = document.createElement("small");
    sm.textContent = tr(`Còn ${toNext} ⭐ nữa là có quà mới`, `${toNext} more ⭐ for the next gift`);
    count.appendChild(sm);
    const bar = document.createElement("div");
    bar.className = "rw-bar";
    bar.innerHTML = `<div style="width:${((STARS_PER_GIFT - toNext) / STARS_PER_GIFT) * 100}%"></div>`;
    box.addEventListener("click", () => openGift(body));
    body.append(box, count, bar);
  }

  function openGift(body) {
    if (!available()) return;
    let item = null;
    updateProgress(p => {
      const d = data(p);
      const locked = ALL.filter(x => !d.owned.includes(x.id));
      d.opened++;
      if (locked.length) { item = locked[rand(locked.length)]; d.owned.push(item.id); }
    });
    body.innerHTML = "";
    const reveal = document.createElement("div");
    reveal.className = "rw-reveal";
    const msg = document.createElement("div");
    msg.className = "rw-count";
    if (!item) {
      reveal.textContent = "🏆";
      msg.textContent = tr("Bé đã sưu tập đủ tất cả quà rồi!", "You've collected everything!");
    } else if (item.kind === "wear") {
      reveal.innerHTML = Mit.svg("cheer", { hat: item });
      msg.textContent = tr(`Mít có ${item.vi.toLowerCase()} mới!`, `Mit got a new ${item.en.toLowerCase()}!`);
      updateProgress(p => { data(p).hat = item.id; });   // wear it straight away
    } else {
      reveal.textContent = item.e;
      const set = SETS.find(s => s.id === item.set);
      msg.textContent = tr(`Sticker mới cho bộ ${set.vi}!`, `A new sticker for the ${set.en} set!`);
    }
    sfx.win(); confetti();
    speak(...(item && item.kind === "wear" ? ["Oa! Mít có đồ mới rồi!", "Wow! Mit has something new to wear!"] : ["Oa! Bé có sticker mới!", "Wow! A new sticker!"]));
    const again = document.createElement("button");
    again.className = "btn-main";
    again.textContent = available() ? tr("🎁 Mở quà tiếp", "🎁 Open another") : tr("✅ Xong", "✅ Done");
    again.addEventListener("click", () => { sfx.tap(); start(); });
    body.append(reveal, msg, again);
    if (window.Path) Path.refresh();
  }

  /* ---------- 📒 Sticker album ---------- */
  function albumTab(body) {
    const owned = data(profile).owned;
    SETS.forEach(s => {
      const sec = document.createElement("div");
      sec.className = "rw-set";
      const have = s.items.filter((_, i) => owned.includes(`${s.id}${i}`)).length;
      sec.innerHTML = `<h3></h3><div class="rw-grid"></div>`;
      sec.querySelector("h3").textContent = `${s.e} ${tr(s.vi, s.en)} · ${have}/${s.items.length}`;
      s.items.forEach((e, i) => {
        const c = document.createElement("div");
        const got = owned.includes(`${s.id}${i}`);
        c.className = "rw-cell" + (got ? "" : " locked");
        c.innerHTML = "<span></span>";
        c.firstChild.textContent = e;
        if (got) c.addEventListener("click", () => { animate(c, "bounce"); sfx.pop(); });
        sec.querySelector(".rw-grid").appendChild(c);
      });
      body.appendChild(sec);
    });
  }

  /* ---------- 👕 Mít's wardrobe ---------- */
  function wearTab(body) {
    const d = data(profile);
    const wrap = document.createElement("div");
    wrap.className = "rw-wear";
    const mit = document.createElement("div");
    mit.className = "rw-mit";
    mit.innerHTML = Mit.svg("happy", { hat: hatOf(profile) });
    const items = document.createElement("div");
    items.className = "rw-items";
    const choose = id => {
      updateProgress(p => { data(p).hat = id; });
      sfx.pop();
      mit.innerHTML = Mit.svg("cheer", { hat: hatOf(profile) });
      speak("Mít đẹp không nào?", "Do I look nice?");
      items.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.id === String(id)));
    };
    const none = document.createElement("button");
    none.dataset.id = "null";
    none.className = d.hat ? "" : "on";
    none.innerHTML = `🚫<small></small>`;
    none.querySelector("small").textContent = tr("Không đội", "Nothing");
    none.addEventListener("click", () => choose(null));
    items.appendChild(none);
    WEAR.forEach(w => {
      const b = document.createElement("button");
      const got = d.owned.includes(w.id);
      b.dataset.id = w.id;
      b.className = (got ? "" : "locked") + (d.hat === w.id ? " on" : "");
      b.innerHTML = `<span></span><small></small>`;
      b.querySelector("span").textContent = w.e;
      b.querySelector("small").textContent = got ? tr(w.vi, w.en) : "?";
      b.addEventListener("click", () => {
        if (!got) { sfx.oops(); speak("Mở quà để có món này nhé!", "Open gifts to get this one!"); return; }
        choose(w.id);
      });
      items.appendChild(b);
    });
    wrap.append(mit, items);
    body.appendChild(wrap);
  }

  function hatOf(p) {
    const id = p && p.rewards && p.rewards.hat;
    return id ? WEAR.find(w => w.id === id) || null : null;
  }

  // The ⭐ counter in the header opens the rewards too
  const starBox = document.querySelector("header .stars");
  starBox.style.cursor = "pointer";
  starBox.addEventListener("click", () => { if (profile) { sfx.tap(); go("rewards"); } });

  GAMES.rewards = { title: ["Quà của bé", "My rewards"], start };
  window.Rewards = {
    available, hatOf,
    addBonus: () => updateProgress(p => { data(p).bonus++; }),
  };
})();
