/* 📖 Truyện tranh — Interactive stories
   Short retellings of Vietnamese folk tales for 3–5 year olds. Each page is read
   aloud; tapping a character makes it move and talk. Scenes are built from emoji
   placed on a painted background, so no image files are needed.
   Actor: [emoji, x%, y%, size (% of scene width), animation, line [vi, en] (optional)] */
(() => {
  const SKY = "linear-gradient(#bfe8ff 0 62%, #9be07f 62%)";
  const SEA = "linear-gradient(#bfe8ff 0 55%, #5ec8f2 55%)";
  const DUSK = "linear-gradient(#ffcf9a, #f59ab0 60%, #7d6bc2)";
  const NIGHT = "linear-gradient(#20204a, #3c3a78)";

  const STORIES = [
    {
      id: "khe", e: "🌳", vi: "Cây khế", en: "The Starfruit Tree",
      pages: [
        { bg: SKY, text: ["Ngày xưa, có hai anh em. Người anh tham lam lấy hết của cải, người em chỉ được một cây khế.",
          "Long ago there were two brothers. The greedy older brother took everything. The younger brother only got a starfruit tree."],
          actors: [["🏠", 18, 52, 22, "wiggle"], ["🧔", 40, 70, 14, "jump", ["Của cải là của ta hết!", "Everything is mine!"]],
            ["👦", 64, 72, 12, "jump", ["Em có cây khế là vui rồi.", "I'm happy with my tree."]], ["🌳", 84, 52, 26, "wiggle"]] },
        { bg: SKY, text: ["Người em chăm chỉ tưới cây. Cây khế ra thật nhiều quả ngọt.",
          "The younger brother watered the tree every day. It grew lots of sweet fruit."],
          actors: [["👦", 30, 72, 13, "jump", ["Cây ơi, lớn nhanh nhé!", "Grow, little tree!"]], ["💦", 46, 62, 8, "wiggle"],
            ["🌳", 66, 50, 34, "wiggle"], ["⭐", 58, 38, 6, "spin"], ["⭐", 72, 32, 6, "spin"], ["⭐", 78, 46, 6, "spin"]] },
        { bg: SKY, text: ["Một hôm, có con chim lớn bay đến ăn khế. Chim nói: Ăn một quả, trả cục vàng. May túi ba gang, mang đi mà đựng.",
          "One day a big bird came to eat the fruit. It said: Eat one fruit, pay with gold. Sew a small bag to hold."],
          actors: [["🌳", 66, 50, 34, "wiggle"], ["🦅", 60, 22, 16, "fly", ["Ăn một quả, trả cục vàng!", "Eat one fruit, pay with gold!"]],
            ["👦", 26, 72, 13, "jump", ["Chim ơi, đừng ăn hết nhé!", "Bird, please don't eat them all!"]]] },
        { bg: SEA, text: ["Người em may một cái túi nhỏ. Chim chở em ra đảo vàng. Em chỉ lấy đầy túi nhỏ rồi về.",
          "He sewed a small bag. The bird flew him to an island of gold. He filled only his small bag and went home."],
          actors: [["🏝️", 72, 66, 26, "wiggle"], ["✨", 72, 48, 10, "spin"], ["🦅", 28, 26, 18, "fly"],
            ["👦", 30, 20, 9, "jump", ["Một túi nhỏ là đủ rồi.", "A small bag is enough."]], ["💰", 44, 34, 8, "jump"]] },
        { bg: SKY, text: ["Người anh biết chuyện, đổi lấy cây khế. Anh may một cái túi thật to để lấy thật nhiều vàng.",
          "The older brother heard about it and traded for the tree. He sewed a huge bag to take lots of gold."],
          actors: [["🧔", 34, 70, 15, "jump", ["Túi to, lấy nhiều vàng!", "A big bag for lots of gold!"]], ["🎒", 54, 72, 16, "wiggle"],
            ["🌳", 80, 50, 26, "wiggle"]] },
        { bg: SEA, text: ["Túi vàng nặng quá, chim bay không nổi. Người anh phải thả vàng xuống biển. Từ đó anh hiểu: tham lam là không tốt.",
          "The bag was too heavy for the bird. He had to drop the gold into the sea. He learned that being greedy is not good."],
          actors: [["🦅", 46, 24, 18, "wiggle", ["Nặng quá, nặng quá!", "Too heavy!"]], ["🧔", 48, 40, 10, "jump", ["Tôi biết lỗi rồi.", "I'm sorry."]],
            ["💰", 60, 70, 9, "drop"], ["🌊", 30, 80, 14, "wiggle"], ["🌊", 78, 82, 14, "wiggle"]] },
      ],
    },
    {
      id: "duahau", e: "🍉", vi: "Sự tích dưa hấu", en: "The Watermelon Legend",
      pages: [
        { bg: SEA, text: ["Ngày xưa, có chàng Mai An Tiêm sống cùng gia đình trên một hòn đảo vắng.",
          "Long ago, Mai An Tiem lived with his family on a lonely island."],
          actors: [["🏝️", 50, 62, 40, "wiggle"], ["👨", 38, 50, 11, "jump", ["Chúng ta sẽ chăm chỉ làm việc!", "We will work hard!"]],
            ["👩", 52, 52, 10, "jump"], ["👧", 63, 55, 8, "jump", ["Bố ơi, con đói!", "Daddy, I'm hungry!"]]] },
        { bg: SEA, text: ["Một hôm, đàn chim bay qua, thả xuống những hạt giống nhỏ màu đen.",
          "One day, some birds flew by and dropped little black seeds."],
          actors: [["🐦", 22, 18, 10, "fly", ["Líu lo, tặng bạn hạt giống!", "Tweet! Seeds for you!"]], ["🐦", 44, 26, 8, "fly"],
            ["⚫", 40, 50, 3, "drop"], ["⚫", 48, 54, 3, "drop"], ["👨", 66, 60, 14, "jump", ["Hạt gì thế nhỉ?", "What seeds are these?"]]] },
        { bg: SKY, text: ["An Tiêm gieo hạt và chăm sóc. Cây mọc lên, ra những quả to tròn, vỏ xanh.",
          "An Tiem planted the seeds and cared for them. They grew big round fruits with green skin."],
          actors: [["👨", 22, 70, 14, "jump", ["Lớn nhanh nhé, cây ơi!", "Grow, plants!"]], ["🌱", 44, 76, 9, "grow"],
            ["🍈", 62, 74, 14, "grow"], ["🍈", 80, 76, 12, "grow"]] },
        { bg: SKY, text: ["Bổ ra, ruột đỏ, hạt đen, ăn ngọt mát. Cả nhà vui lắm!",
          "Inside it was red with black seeds, sweet and cool. The whole family was so happy!"],
          actors: [["🍉", 50, 56, 20, "spin"], ["😋", 24, 66, 12, "jump", ["Ngọt quá!", "So sweet!"]], ["👧", 76, 68, 12, "jump", ["Con thích dưa hấu!", "I love watermelon!"]]] },
        { bg: SEA, text: ["An Tiêm khắc tên lên quả rồi thả xuống biển. Mọi người nhặt được và trồng dưa hấu khắp nơi.",
          "He carved his name on the fruits and let them float away. People found them and planted watermelons everywhere."],
          actors: [["🍈", 30, 68, 10, "float"], ["🍈", 50, 72, 9, "float"], ["⛵", 78, 58, 16, "float", ["Ô, quả gì đây?", "Oh, what fruit is this?"]],
            ["👨", 14, 44, 11, "jump", ["Đi đi, dưa ơi!", "Off you go!"]]] },
      ],
    },
    {
      id: "cuoi", e: "🌕", vi: "Chú Cuội cung trăng", en: "Cuoi on the Moon",
      pages: [
        { bg: SKY, text: ["Ngày xưa, chú Cuội tìm được một cây đa thần kỳ. Lá cây chữa được bệnh.",
          "Long ago, Cuoi found a magic banyan tree. Its leaves could make anyone feel better."],
          actors: [["👦", 26, 70, 14, "jump", ["Cây đa thần kỳ quá!", "What a magic tree!"]], ["🌳", 64, 50, 34, "wiggle"],
            ["✨", 60, 26, 10, "spin"], ["🐕", 86, 76, 12, "jump", ["Gâu gâu!", "Woof woof!"]]] },
        { bg: SKY, text: ["Cuội mang cây về trồng và dặn vợ: Nhớ tưới nước sạch cho cây nhé!",
          "He planted it at home and told his wife: Remember to water it with clean water!"],
          actors: [["👦", 24, 70, 14, "jump", ["Nhớ tưới nước sạch nhé!", "Clean water only!"]], ["👩", 44, 70, 13, "jump", ["Em nhớ rồi.", "I'll remember."]],
            ["🌳", 74, 52, 28, "wiggle"], ["💧", 58, 60, 7, "drop"]] },
        { bg: SKY, text: ["Một hôm, vợ Cuội quên mất, tưới nhầm nước bẩn. Cây đa rung rinh rồi bay lên trời!",
          "One day his wife forgot and used dirty water. The tree shook and started to fly up to the sky!"],
          actors: [["🌳", 60, 36, 30, "float", ["Vù vù!", "Whoosh!"]], ["😮", 26, 72, 13, "jump", ["Ơ kìa, cây bay rồi!", "Oh no, the tree is flying!"]],
            ["☁️", 20, 18, 12, "float"], ["☁️", 86, 22, 10, "float"]] },
        { bg: DUSK, text: ["Cuội chạy theo, níu lấy rễ cây và bay lên cùng cây đa.",
          "Cuoi ran after it, grabbed the roots and flew up with the tree."],
          actors: [["🌳", 56, 28, 26, "float"], ["👦", 58, 56, 11, "wiggle", ["Đợi tôi với!", "Wait for me!"]],
            ["☁️", 18, 70, 14, "float"], ["☁️", 86, 64, 12, "float"]] },
        { bg: NIGHT, text: ["Cây đa bay lên tận cung trăng. Đêm Trung thu, nhìn lên trăng, bé sẽ thấy chú Cuội ngồi dưới gốc cây đa.",
          "The tree flew all the way to the moon. On Mid-Autumn night, look up and you can see Cuoi sitting under the banyan tree."],
          actors: [["🌕", 64, 36, 36, "spin"], ["🌳", 66, 30, 10, "wiggle"], ["👦", 72, 40, 6, "jump", ["Chào các bạn nhỏ!", "Hello, little friends!"]],
            ["🏮", 16, 30, 10, "wiggle"], ["🏮", 28, 52, 8, "wiggle"], ["⭐", 12, 10, 5, "spin"], ["⭐", 40, 16, 4, "spin"], ["👧", 22, 82, 11, "jump", ["Trăng đẹp quá!", "What a pretty moon!"]]] },
      ],
    },
  ];

  let story = null;
  let page = 0;

  addStyle(`
    .st-library { flex: 1; display: flex; gap: 20px; justify-content: center; align-content: center; flex-wrap: wrap; padding: 10px; overflow: auto; }
    .st-book {
      width: 240px; min-height: 240px; border-radius: 28px; background: var(--card); box-shadow: 0 10px 0 rgba(59,47,74,.18);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 16px; position: relative;
    }
    .st-book:active { transform: translateY(6px); }
    .st-book .cv { font-size: 96px; line-height: 1; }
    .st-book .tt { font-size: 24px; font-weight: 800; text-align: center; }
    .st-book .tt small { display: block; font-size: 15px; color: var(--muted); font-weight: 600; }
    .st-book.read::after { content: "⭐"; position: absolute; top: 10px; right: 14px; font-size: 24px; }
    .st-reader { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; align-items: center; }
    .st-scene { position: relative; width: 100%; max-width: 900px; aspect-ratio: 16 / 9; max-height: 62%;
      border-radius: 24px; overflow: hidden; box-shadow: var(--shadow); flex-shrink: 1; }
    .st-actor { position: absolute; transform: translate(-50%, -50%); line-height: 1; background: none; padding: 0; }
    .st-actor span { display: inline-block; }
    .st-actor.idle span { animation: st-bob 2.6s ease-in-out infinite; }
    @keyframes st-bob { 50% { transform: translateY(-4%); } }
    .st-actor .jump { animation: st-jump .6s; }
    @keyframes st-jump { 40% { transform: translateY(-35%) scale(1.1); } }
    .st-actor .wiggle { animation: st-wiggle .7s; }
    @keyframes st-wiggle { 25% { transform: rotate(-12deg) scale(1.1); } 75% { transform: rotate(12deg) scale(1.1); } }
    .st-actor .spin { animation: st-spin .8s; }
    @keyframes st-spin { to { transform: rotate(360deg) scale(1.1); } }
    .st-actor .fly { animation: st-fly 1.2s; }
    @keyframes st-fly { 30% { transform: translate(25%, -25%); } 65% { transform: translate(-20%, 10%); } }
    .st-actor .grow { animation: st-grow .8s; }
    @keyframes st-grow { 0% { transform: scale(.3); } 60% { transform: scale(1.3); } }
    .st-actor .drop { animation: st-drop .8s; }
    @keyframes st-drop { 0% { transform: translateY(-120%); opacity: 0; } 70% { transform: translateY(8%); } }
    .st-actor .float { animation: st-float 1.4s; }
    @keyframes st-float { 50% { transform: translateY(-22%) rotate(-6deg); } }
    .st-text { max-width: 900px; width: 100%; text-align: center; font-size: clamp(18px, 2.6vw, 26px); font-weight: 700; }
    .st-text small { display: block; font-size: .78em; color: var(--muted); font-weight: 600; margin-top: 4px; }
    .st-text .w { border-radius: 6px; padding: 0 1px; cursor: pointer; transition: background .15s; }
    .st-text .w.on { background: #ffe58a; color: var(--ink); }
    .st-text .w:active { background: #c9ecff; }
    .st-nav { display: flex; align-items: center; gap: 14px; }
    .st-dots { display: flex; gap: 6px; }
    .st-dots i { width: 12px; height: 12px; border-radius: 50%; background: #e5dccb; }
    .st-dots i.on { background: var(--c2); }
    @media (max-width: 600px) {
      .st-nav { gap: 6px; }
      .st-nav .round { width: 46px; height: 46px; font-size: 20px; }
      .st-dots { gap: 4px; }
      .st-dots i { width: 8px; height: 8px; }
    }
  `);

  addScreen("story", `
    <div class="st-library" id="stLibrary"></div>
    <div class="st-reader hide" id="stReader">
      <div class="st-scene" id="stScene"></div>
      <div class="st-text" id="stText"></div>
      <div class="st-nav">
        <button class="round" id="stBooks" aria-label="Chọn truyện">📚</button>
        <button class="round" id="stPrev" aria-label="Trang trước">◀️</button>
        <div class="st-dots" id="stDots"></div>
        <button class="round" id="stNext" aria-label="Trang sau">▶️</button>
        <button class="round speak-btn" id="stSay" aria-label="Đọc lại">🔊</button>
      </div>
    </div>`);

  function readStories() { return (profile && profile.stats.storiesRead) || []; }

  function showLibrary() {
    story = null;
    $("stReader").classList.add("hide");
    const lib = $("stLibrary");
    lib.classList.remove("hide");
    lib.innerHTML = "";
    STORIES.forEach(s => {
      const b = document.createElement("button");
      b.className = "st-book" + (readStories().includes(s.id) ? " read" : "");
      b.innerHTML = `<span class="cv"></span><span class="tt"></span>`;
      b.querySelector(".cv").textContent = s.e;
      const tt = b.querySelector(".tt");
      tt.textContent = mode === "en" ? s.en : s.vi;
      if (mode === "both") { const sm = document.createElement("small"); sm.textContent = s.en; tt.appendChild(sm); }
      b.addEventListener("click", () => { sfx.tap(); openStory(s); });
      lib.appendChild(b);
    });
  }

  function openStory(s) {
    story = s;
    page = 0;
    $("stLibrary").classList.add("hide");
    $("stReader").classList.remove("hide");
    showPage();
  }

  /** Size emoji relative to the scene width, so scenes look the same on any screen. */
  function sizeActors() {
    const scene = $("stScene");
    const w = scene.clientWidth;
    scene.querySelectorAll(".st-actor").forEach(a => { a.style.fontSize = (w * a.dataset.size / 100) + "px"; });
  }

  function showPage() {
    const pg = story.pages[page];
    const scene = $("stScene");
    scene.style.background = pg.bg;
    scene.innerHTML = "";
    pg.actors.forEach(([e, x, y, size, anim, line]) => {
      const a = document.createElement("button");
      a.className = "st-actor" + (["wiggle", "float"].includes(anim) ? " idle" : "");
      a.style.left = x + "%";
      a.style.top = y + "%";
      a.dataset.size = size;
      a.innerHTML = "<span></span>";
      a.querySelector("span").textContent = e;
      a.addEventListener("click", () => {
        const sp = a.querySelector("span");
        sp.classList.remove(anim); void sp.offsetWidth; sp.classList.add(anim);
        sfx.tap();
        narrationId++;
        if (line) speak(line[0], line[1]);
      });
      scene.appendChild(a);
    });
    sizeActors();

    renderWords(pg.text);
    $("stDots").innerHTML = story.pages.map((_, i) => `<i class="${i === page ? "on" : ""}"></i>`).join("");
    $("stPrev").disabled = page === 0;
    readPage();
  }

  /* ---------- Words that light up while they're read; tap a word to hear it ---------- */
  // lines[lang] = [{ el, start, end }] — character range of every word in that language's sentence
  const lines = {};
  let lightTimer = null;

  function renderWords([vi, en]) {
    const box = $("stText");
    box.innerHTML = "";
    const langs = mode === "en" ? ["en"] : mode === "vi" ? ["vi"] : ["vi", "en"];
    langs.forEach((lang, n) => {
      const text = lang === "vi" ? vi : en;
      const line = document.createElement(n ? "small" : "div");
      lines[lang] = [];
      const re = /\S+/g;
      let m, last = 0;
      while ((m = re.exec(text))) {
        line.append(text.slice(last, m.index));
        const w = document.createElement("span");
        w.className = "w";
        w.textContent = m[0];
        const word = m[0].replace(/[.,!?:;"“”]/g, "");
        w.addEventListener("click", () => {
          narrationId++;                      // a single word doesn't finish the story
          animate(w, "bounce");
          say([{ vi: lang === "vi" ? word : "", en: lang === "en" ? word : "" }], undefined, lang);
        });
        line.appendChild(w);
        lines[lang].push({ el: w, start: m.index, end: m.index + m[0].length });
        last = m.index + m[0].length;
      }
      line.append(text.slice(last));
      box.appendChild(line);
    });
    if (!langs.includes("vi")) lines.vi = [];
    if (!langs.includes("en")) lines.en = [];
  }

  function lightAt(lang, charIndex) {
    (lines[lang] || []).forEach(w => w.el.classList.toggle("on", charIndex >= w.start && charIndex < w.end + 1));
  }
  function lightOff() { clearInterval(lightTimer); Object.values(lines).flat().forEach(w => w.el.classList.remove("on")); }

  /**
   * Follow the voice: exact word positions when the browser reports them, otherwise an estimate.
   * Only the newest narration may move or clear the highlight (an older, interrupted one can
   * still report "ended" after the next page has started reading).
   */
  let activeFollower = null;
  function follower() {
    let exact = false;
    const me = {
      onStart(lang) {
        activeFollower = me;
        lightOff();
        exact = false;
        const started = Date.now(), msPerChar = lang === "vi" ? 78 : 66;   // about how fast the voice reads
        lightTimer = setInterval(() => { if (!exact && activeFollower === me) lightAt(lang, Math.floor((Date.now() - started) / msPerChar)); }, 120);
        lightAt(lang, 0);
      },
      onBoundary(lang, charIndex) { if (activeFollower !== me) return; exact = true; clearInterval(lightTimer); lightAt(lang, charIndex); },
      onEnd() { if (activeFollower === me) lightOff(); },
    };
    return me;
  }

  // Each narration gets an id. Anything that interrupts it (tapping a character or a word, turning
  // the page) bumps the id first, so an interrupted last page doesn't count as "finished".
  let narrationId = 0;
  function readPage() {
    const pg = story.pages[page];
    const last = page === story.pages.length - 1;
    const id = ++narrationId;
    say([{ vi: pg.text[0], en: pg.text[1], ...follower() }], last ? () => { if (id === narrationId) finishStory(); } : undefined);
  }

  let finishedThisTime = false;
  function finishStory() {
    if (current !== "story" || !story || finishedThisTime || page !== story.pages.length - 1) return;
    finishedThisTime = true;
    addWin("story");
    updateProgress(p => {
      p.stats.storiesRead = p.stats.storiesRead || [];
      if (!p.stats.storiesRead.includes(story.id)) p.stats.storiesRead.push(story.id);
    });
    praise("Hết truyện rồi!", "The end!");
  }

  $("stBooks").addEventListener("click", () => { sfx.tap(); narrationId++; showLibrary(); stopVoice(); });
  $("stPrev").addEventListener("click", () => { if (page > 0) { sfx.tap(); narrationId++; page--; showPage(); } });
  $("stNext").addEventListener("click", () => {
    sfx.tap();
    narrationId++;
    if (page < story.pages.length - 1) { page++; finishedThisTime = false; showPage(); }
    else { showLibrary(); stopVoice(); }
  });
  $("stSay").addEventListener("click", () => { animate($("stSay"), "bounce"); readPage(); });
  window.addEventListener("resize", () => { if (current === "story" && story) sizeActors(); });

  GAMES.story = { title: ["Truyện tranh", "Stories"], start: () => { finishedThisTime = false; showLibrary(); } };
})();
