/* 💛 Góc bố mẹ — Parents' corner (opened from the profiles screen, behind the parent gate)
   - Settings: app language, play time limit and break length (see games/screentime.js)
   - Full screen / installed app / back button (see games/fullscreen.js)
   - Weekly report per child (from the activity log kept by games/path.js)
   - Support: Buy Me a Coffee (a plain link: no widget/script, nothing tracked) and
     QR codes in assets/ (bank VietQR + MoMo); each QR is hidden if its image is missing
   - Promise: free, no ads, no data collected
   - Credits for the sounds (required by their licenses) */
(() => {
  const COFFEE_URL = "https://buymeacoffee.com/anhtomks";
  // Every text is [Vietnamese, English]; the page is rebuilt in the current language each time it opens.
  const QR_CODES = [
    { img: "assets/vietqr.png", label: ["🏦 Ngân hàng ACB", "🏦 ACB bank"], alt: ["Mã VietQR ngân hàng ACB để ủng hộ", "ACB bank VietQR code for donations"] },
    { img: "assets/momo-qr.jpg", label: ["💗 Ví MoMo", "💗 MoMo wallet"], alt: ["Mã QR ví MoMo để ủng hộ", "MoMo wallet QR code for donations"] },
  ];
  const CREDITS = [
    { what: ["Chó, mèo, bò, cừu, gà con, ngựa, dê", "Dog, cat, cow, sheep, chick, horse, goat"],
      src: "Baby animals sounds pack — OpenGameArt.org", license: "CC0", url: "https://opengameart.org/content/baby-animals-sounds-pack" },
    { what: ["Vịt, lợn", "Duck, pig"],
      src: "Farm animals — Secretlondon (OpenGameArt.org / Wikimedia Commons)", license: "CC-BY-SA 3.0", url: "https://opengameart.org/content/farm-animals" },
    { what: ["Ếch", "Frog"],
      src: "Frogs croaking in a pipe in Thailand — Amada44 (Wikimedia Commons)", license: "CC-BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Frogs_croaking_in_a_pipe_in_Thailand.flac" },
  ];
  const TEXT = {
    promiseTitle: ["🤝 Cam kết của Bé Vui Học", "🤝 Our promise"],
    promise: [
      ["✅ Miễn phí, không quảng cáo.", "✅ Free, with no ads."],
      ["✅ Không thu thập dữ liệu của bé: tên, tiến độ và giọng thu âm chỉ lưu trên máy này.",
       "✅ No data collected: names, progress and voice recordings stay on this device only."],
      ["✅ Không có đường link ra ngoài trong khu vực của bé.", "✅ No links to other websites in the children's area."],
    ],
    supportTitle: ["💛 Ủng hộ để app tiếp tục phát triển", "💛 Support the app"],
    support: ["Nếu Bé Vui Học có ích cho gia đình, bố mẹ có thể mời nhóm làm app một ly cà phê. Mọi ủng hộ đều là tự nguyện.",
              "If this app helps your family, you can buy the team a coffee. Every gift is completely optional."],
    qrNote: ["Quét bằng app ngân hàng hoặc ví điện tử (MoMo, ZaloPay…)", "Scan with a Vietnamese banking app or e-wallet (MoMo, ZaloPay…)"],
    creditsTitle: ["🎵 Ghi công âm thanh", "🎵 Sound credits"],
    creditsIntro: ["Tiếng xe cộ, nhạc cụ và hiệu ứng được tạo bằng code. Tiếng con vật dùng các bản ghi sau:",
                   "Vehicle, instrument and effect sounds are generated in code. Animal sounds use these recordings:"],
    creditsNote: ["Các bản ghi đã được cắt ngắn, ghép và chỉnh âm lượng cho phù hợp với app.",
                  "The recordings were trimmed, joined and volume-adjusted for the app."],
  };
  const T = pair => tr(pair[0], pair[1]);
  const LANGS = [["vi", "VI", "Tiếng Việt"], ["both", "VI+EN", "Song ngữ", "Both"], ["en", "EN", "English"]];

  addStyle(`
    .pa-body { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 6px 4px 20px; }
    .pa-card { width: 100%; max-width: 680px; background: var(--card); border-radius: 24px; box-shadow: var(--shadow); padding: 18px 20px; }
    .pa-card h2 { margin: 0 0 8px; font-size: 22px; }
    .pa-card p { margin: 6px 0; font-size: 17px; line-height: 1.45; }
    .pa-card ul { margin: 6px 0; padding-left: 20px; font-size: 15px; line-height: 1.5; }
    .pa-card a { color: #2b6fd6; font-weight: 700; }
    .pa-coffee {
      display: inline-flex; align-items: center; gap: 10px; margin-top: 8px; padding: 12px 22px; border-radius: 18px;
      background: #ffdd00; color: #1b1b1b !important; text-decoration: none; font-size: 20px; font-weight: 800; box-shadow: var(--shadow);
    }
    .pa-qrs { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 18px; margin-top: 16px; }
    .pa-qr { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .pa-qr b { font-size: 17px; }
    .pa-qr img { width: min(250px, 72vw); border-radius: 16px; background: #fff; box-shadow: 0 2px 10px rgba(59,47,74,.12); }
    .pa-qr-note { text-align: center; font-size: 15px; color: var(--muted); font-weight: 600; margin-top: 8px; }
    .pa-promise li { list-style: none; margin-left: -20px; font-size: 17px; }
    .pa-set { margin: 12px 0 4px; }
    .pa-set > b { display: block; font-size: 17px; margin-bottom: 6px; }
    .pa-opts { display: flex; flex-wrap: wrap; gap: 8px; }
    .pa-opts button { background: #f6f0e2; border-radius: 16px; padding: 8px 14px; font-size: 17px; font-weight: 800; }
    .pa-opts button.on { background: var(--c3); outline: 3px solid var(--ink); }
    .pa-custom { display: inline-flex; align-items: center; gap: 6px; background: #f6f0e2; border-radius: 16px; padding: 4px 6px 4px 10px; }
    .pa-custom.on { background: var(--c3); outline: 3px solid var(--ink); }
    .pa-custom input { width: 74px; font: inherit; font-size: 17px; font-weight: 800; text-align: center; color: var(--ink);
      border: 2px solid #e5dccb; border-radius: 12px; padding: 4px 6px; background: #fff; user-select: text; -webkit-user-select: text; }
    .pa-custom input:focus { outline: none; border-color: var(--c2); }
    .pa-custom input.bad { border-color: #ff4d4d; }
    .pa-custom span { font-size: 16px; font-weight: 700; }
    .pa-kids { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .pa-kids button { background: #f6f0e2; border-radius: 16px; padding: 6px 14px; font-size: 17px; font-weight: 800; }
    .pa-kids button.on { background: var(--c3); outline: 3px solid var(--ink); }
    .pa-nums { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; margin: 8px 0; }
    .pa-nums div { background: #f6f0e2; border-radius: 16px; padding: 8px 10px; text-align: center; font-size: 14px; font-weight: 700; color: var(--muted); }
    .pa-nums b { display: block; font-size: 26px; color: var(--ink); }
    .pa-week { display: flex; align-items: flex-end; gap: 8px; height: 90px; margin: 6px 0 2px; }
    .pa-week div { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; font-size: 12px; font-weight: 700; color: var(--muted); }
    .pa-week i { width: 100%; max-width: 34px; border-radius: 8px 8px 4px 4px; background: var(--c2); min-height: 3px; }
    .pa-week div.today i { background: var(--c4); }
    .pa-areas { display: grid; gap: 6px; margin-top: 10px; }
    .pa-area { display: grid; grid-template-columns: 170px 1fr 34px; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; }
    .pa-area .bar { height: 14px; border-radius: 7px; background: #efe6d3; overflow: hidden; }
    .pa-area .bar i { display: block; height: 100%; background: linear-gradient(90deg, #ffd23f, #ff9f43); }
    .pa-tip { margin-top: 10px; padding: 10px 14px; border-radius: 16px; background: #fff7d6; font-size: 16px; font-weight: 700; line-height: 1.45; }
    @media (max-width: 600px) { .pa-area { grid-template-columns: 120px 1fr 30px; font-size: 13px; } }
    .pa-kiosk .pa-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
    .pa-kiosk .pa-actions button { background: var(--c2); border-radius: 16px; padding: 10px 16px; font-size: 17px; font-weight: 800; box-shadow: var(--shadow); }
    .pa-kiosk .pa-ok { margin-top: 10px; padding: 10px 14px; border-radius: 16px; background: #eafbea; font-size: 16px; font-weight: 700; }
    .pa-kiosk details { margin-top: 12px; background: #f6f0e2; border-radius: 16px; padding: 10px 14px; }
    .pa-kiosk summary { font-size: 17px; font-weight: 800; cursor: pointer; }
    .pa-kiosk details ol { margin: 8px 0 2px; padding-left: 22px; font-size: 15px; line-height: 1.55; }
    .pa-kiosk details p { font-size: 15px; }
    .pa-opts .pa-custom button { background: var(--card); padding: 6px 12px; font-size: 15px; box-shadow: var(--shadow); }
    .pa-status { margin-top: 12px; padding: 10px 14px; border-radius: 16px; background: #eef8ff; font-size: 17px; font-weight: 700;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .pa-status.locked { background: #fff0f0; }
    .pa-status button { background: var(--c4); border-radius: 14px; padding: 8px 14px; font-size: 16px; font-weight: 800; box-shadow: var(--shadow); }
  `);

  const sec = addScreen("parents", `<div class="pa-body" id="paBody"></div>`);

  /** Build the page in the current language. */
  function render() {
    const body = $("paBody");
    body.innerHTML = `
      <div class="pa-card pa-settings"><h2></h2>
        <div class="pa-set"><b class="l-lang"></b><div class="pa-opts" id="paLang"></div></div>
        <div class="pa-set"><b class="l-limit"></b><div class="pa-opts" id="paLimit"></div></div>
        <div class="pa-set"><b class="l-rest"></b><div class="pa-opts" id="paRest"></div></div>
        <div class="pa-status" id="paStatus"></div>
      </div>
      <div class="pa-card pa-report"></div>
      <div class="pa-card pa-kiosk"></div>
      <div class="pa-card pa-promise"><h2></h2><ul></ul></div>
      <div class="pa-card pa-support">
        <h2></h2><p></p>
        <a class="pa-coffee" target="_blank" rel="noopener noreferrer">☕ Buy me a coffee</a>
        <div class="pa-qrs"></div>
        <div class="pa-qr-note hide"></div>
      </div>
      <div class="pa-card pa-credits"><h2></h2><p></p><ul></ul><p style="font-size:14px;color:var(--muted)"></p></div>`;
    body.scrollTop = 0;

    renderSettings(body.querySelector(".pa-settings"));
    renderReport(body.querySelector(".pa-report"));
    renderKiosk(body.querySelector(".pa-kiosk"));

    const promise = body.querySelector(".pa-promise");
    promise.querySelector("h2").textContent = T(TEXT.promiseTitle);
    TEXT.promise.forEach(line => { const li = document.createElement("li"); li.textContent = T(line); promise.querySelector("ul").appendChild(li); });

    const support = body.querySelector(".pa-support");
    support.querySelector("h2").textContent = T(TEXT.supportTitle);
    support.querySelector("p").textContent = T(TEXT.support);
    support.querySelector(".pa-coffee").href = COFFEE_URL;
    const note = support.querySelector(".pa-qr-note");
    note.textContent = T(TEXT.qrNote);
    // Each QR code appears only once its image has loaded (a missing file just stays hidden)
    QR_CODES.forEach(q => {
      const box = document.createElement("div");
      box.className = "pa-qr hide";
      const title = document.createElement("b");
      title.textContent = T(q.label);
      const img = document.createElement("img");
      img.alt = T(q.alt);
      img.onload = () => { box.classList.remove("hide"); note.classList.remove("hide"); };
      img.src = q.img;
      box.append(title, img);
      support.querySelector(".pa-qrs").appendChild(box);
    });

    const credits = body.querySelector(".pa-credits");
    const [h2, intro, list, foot] = [credits.querySelector("h2"), credits.querySelector("p"), credits.querySelector("ul"), credits.querySelector("p:last-child")];
    h2.textContent = T(TEXT.creditsTitle);
    intro.textContent = T(TEXT.creditsIntro);
    foot.textContent = T(TEXT.creditsNote);
    CREDITS.forEach(c => {
      const li = document.createElement("li");
      li.append(`${T(c.what)}: `);
      const a = document.createElement("a");
      a.href = c.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = c.src;
      li.append(a, ` (${c.license})`);
      list.appendChild(li);
    });
  }

  // Button next to 🎙️ and ⚙️ on the profiles screen; opens behind the parent gate
  const btn = document.createElement("button");
  btn.className = "round";
  btn.textContent = "💛";
  btn.setAttribute("aria-label", "Góc bố mẹ");
  btn.addEventListener("click", () => { sfx.tap(); parentGate(() => go("parents")); });
  $("voicesBtn").before(btn);

  /* ---------- Settings: language + play time ---------- */
  function optionButtons(box, options, isOn, onPick) {
    box.innerHTML = "";
    options.forEach(([value, text]) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.classList.toggle("on", isOn(value));
      b.addEventListener("click", () => { sfx.tap(); onPick(value); });
      box.appendChild(b);
    });
  }

  /**
   * "[ 25 ] phút [Đặt]" after the preset buttons, for any other number of minutes.
   * Highlighted when the current value isn't one of the presets.
   */
  function customMinutes(box, value, presets, max, onSet) {
    const wrap = document.createElement("span");
    wrap.className = "pa-custom";
    const custom = value > 0 && !presets.includes(value);
    wrap.classList.toggle("on", custom);
    const input = document.createElement("input");
    input.type = "number";
    input.inputMode = "numeric";
    input.min = 1;
    input.max = max;
    input.step = 1;
    input.placeholder = tr("Số", "No.");
    input.setAttribute("aria-label", tr(`Số phút khác (1–${max})`, `Other number of minutes (1–${max})`));
    if (custom) input.value = value;
    const unit = document.createElement("span");
    unit.textContent = tr("phút", "min");
    const set = document.createElement("button");
    set.textContent = tr("Đặt", "Set");
    const apply = () => {
      const n = Number(input.value);
      if (!Number.isInteger(n) || n < 1 || n > max) {
        sfx.oops();
        input.classList.add("bad");
        animate(wrap, "shake");
        input.focus();
        return;
      }
      sfx.tap();
      onSet(n);
    };
    set.addEventListener("click", apply);
    input.addEventListener("keydown", e => { if (e.key === "Enter") apply(); });
    input.addEventListener("input", () => input.classList.remove("bad"));
    wrap.append(input, unit, set);
    box.appendChild(wrap);
  }

  /** "45 phút", "2 giờ", "1 giờ 30 phút" / "45 min", "2 hours", "1 h 30 min" */
  function minutesLabel(m) {
    if (m < 60) return tr(`${m} phút`, `${m} min`);
    const h = Math.floor(m / 60), r = m % 60;
    if (!r) return tr(`${h} giờ`, `${h} hour${h > 1 ? "s" : ""}`);
    return tr(`${h} giờ ${r} phút`, `${h} h ${r} min`);
  }

  function renderSettings(card) {
    card.querySelector("h2").textContent = tr("⚙️ Cài đặt", "⚙️ Settings");
    card.querySelector(".l-lang").textContent = tr("🌐 Ngôn ngữ của app", "🌐 App language");
    card.querySelector(".l-limit").textContent = tr("⏰ Thời gian chơi mỗi lượt", "⏰ Play time per session");
    card.querySelector(".l-rest").textContent = tr("😴 Nghỉ bao lâu rồi mới mở lại", "😴 Break before the app opens again");

    optionButtons($("paLang"), LANGS.map(([v, short, vi, en]) => [v, `${short} · ${tr(vi, en || vi)}`]),
      v => v === mode, v => setMode(v));   // setMode rebuilds this page in the new language
    const setLimit = v => { ScreenTime.setLimit(v); renderSettings(card); };
    const setRest = v => { ScreenTime.setRest(v); renderSettings(card); };
    optionButtons($("paLimit"), ScreenTime.LIMITS.map(m => [m, m ? minutesLabel(m) : tr("Không giới hạn", "No limit")]),
      v => v === ScreenTime.limit, setLimit);
    customMinutes($("paLimit"), ScreenTime.limit, ScreenTime.LIMITS, 600, setLimit);          // up to 10 hours
    optionButtons($("paRest"), ScreenTime.RESTS.map(m => [m, m === -1 ? tr("Đến ngày mai", "Until tomorrow") : minutesLabel(m)]),
      v => v === ScreenTime.rest, setRest);
    customMinutes($("paRest"), ScreenTime.rest, ScreenTime.RESTS, 1440, setRest);             // up to 24 hours
    // The break only matters when there is a time limit
    card.querySelector(".l-rest").parentElement.classList.toggle("hide", !ScreenTime.limit);
    renderStatus();
  }

  /* ---------- 📊 This week, per child ---------- */
  let reportKid = null;

  function renderReport(card) {
    card.innerHTML = "";
    if (!window.Path || !profiles.length) { card.classList.add("hide"); return; }
    card.classList.remove("hide");
    const kid = profiles.find(p => p.id === reportKid) || profile || profiles[0];
    reportKid = kid.id;
    const h2 = document.createElement("h2");
    h2.textContent = tr("📊 Tuần này của bé", "📊 This week");
    card.appendChild(h2);

    if (profiles.length > 1) {
      const kids = document.createElement("div");
      kids.className = "pa-kids";
      profiles.forEach(p => {
        const b = document.createElement("button");
        b.textContent = `${p.avatar} ${p.name}`;
        b.classList.toggle("on", p === kid);
        b.addEventListener("click", () => { sfx.tap(); reportKid = p.id; renderReport(card); });
        kids.appendChild(b);
      });
      card.appendChild(kids);
    }

    const days = Path.lastDays(7).reverse();                 // oldest → today
    const log = kid.log || {};
    const dayGames = d => Object.values((log[d] && log[d].games) || {}).reduce((a, b) => a + b, 0);
    const minutes = days.map(d => (log[d] && log[d].minutes) || 0);
    const activeDays = days.filter(d => dayGames(d) > 0 || (log[d] && log[d].minutes)).length;
    const totalActs = days.reduce((n, d) => n + dayGames(d), 0);
    const path = kid.path && kid.path.date === Path.dayKey() ? kid.path : null;
    const s = kid.stats || {};

    // Headline numbers
    const nums = document.createElement("div");
    nums.className = "pa-nums";
    [[minutes.reduce((a, b) => a + b, 0), tr("phút chơi", "minutes played")],
     [`${activeDays}/7`, tr("ngày có học", "days active")],
     [totalActs, tr("lượt học", "activities")],
     [path ? `${path.steps.filter(x => x.done).length}/${path.steps.length}` : "–", tr("bài hôm nay", "today's path")],
     [kid.stars || 0, tr("ngôi sao", "stars")]].forEach(([v, l]) => {
      const d = document.createElement("div");
      d.innerHTML = "<b></b>";
      d.firstChild.textContent = v;
      d.append(l);
      nums.appendChild(d);
    });
    card.appendChild(nums);

    // Minutes per day, last 7 days
    const week = document.createElement("div");
    week.className = "pa-week";
    const maxMin = Math.max(10, ...minutes);
    const dayNames = mode === "en" ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    days.forEach((d, i) => {
      const col = document.createElement("div");
      col.classList.toggle("today", i === days.length - 1);
      col.title = `${minutes[i]} ${tr("phút", "min")}`;
      col.innerHTML = `<span></span><i style="height:${Math.round(minutes[i] / maxMin * 70)}px"></i><span></span>`;
      col.firstChild.textContent = minutes[i] ? minutes[i] : "";
      col.lastChild.textContent = dayNames[new Date(d + "T12:00").getDay()];
      week.appendChild(col);
    });
    card.appendChild(week);

    // Activities per learning area
    const areaCount = Path.AREAS.map(a => ({ a, n: days.reduce((sum, d) => sum + a.games.reduce((x, g) => x + ((log[d] && log[d].games[g]) || 0), 0), 0) }));
    const maxArea = Math.max(1, ...areaCount.map(x => x.n));
    const areas = document.createElement("div");
    areas.className = "pa-areas";
    areaCount.forEach(({ a, n }) => {
      const row = document.createElement("div");
      row.className = "pa-area";
      row.innerHTML = `<span></span><span class="bar"><i style="width:${n / maxArea * 100}%"></i></span><span></span>`;
      row.firstChild.textContent = `${a.e} ${tr(a.vi, a.en)}`;
      row.lastChild.textContent = n;
      areas.appendChild(row);
    });
    card.appendChild(areas);

    // What the child did well and what to try next
    const tip = document.createElement("div");
    tip.className = "pa-tip";
    if (!totalActs) {
      tip.textContent = tr(`Tuần này ${kid.name} chưa chơi trò nào. Bấm "▶ Chơi tiếp" ở màn hình chính để bắt đầu nhé!`,
                           `${kid.name} hasn't played this week yet. Tap "▶ Play next" on the home screen to start!`);
    } else {
      const sorted = [...areaCount].sort((x, y) => y.n - x.n);
      const best = sorted[0].a, least = sorted[sorted.length - 1].a;
      const milestones = tr(
        `Đã nghe ${(s.animals || []).length}/${ANIMALS.length} con vật, xem ${(s.letters || []).length} chữ cái, tô xong ${(s.traced || []).length} bài tô và ${(s.pictures || []).length} bức tranh.`,
        `Heard ${(s.animals || []).length}/${ANIMALS.length} animals, looked at ${(s.letters || []).length} letters, finished ${(s.traced || []).length} tracings and ${(s.pictures || []).length} pictures.`);
      tip.textContent = tr(
        `⭐ ${kid.name} chơi nhiều nhất phần ${best.vi.toLowerCase()}. 💡 Nên cho bé chơi thêm phần ${least.vi.toLowerCase()}. ${milestones}`,
        `⭐ ${kid.name} played ${best.en.toLowerCase()} the most. 💡 Try more ${least.en.toLowerCase()} next. ${milestones}`);
    }
    card.appendChild(tip);
  }

  /* ---------- Full screen & staying inside the app ---------- */
  const ONOFF = () => [[true, tr("Bật", "On")], [false, tr("Tắt", "Off")]];

  function renderKiosk(card) {
    card.innerHTML = `
      <h2></h2><p class="intro"></p>
      <div class="pa-set fs-row"><b></b><div class="pa-opts" id="paFs"></div></div>
      <div class="pa-set"><b class="l-back"></b><div class="pa-opts" id="paBack"></div></div>
      <div class="pa-ok hide" id="paFsOk"></div>
      <div class="pa-actions" id="paFsActions"></div>
      <details id="paInstallHelp"><summary></summary><div class="steps"></div></details>
      <details id="paLockHelp"><summary></summary><div class="steps"></div></details>`;
    card.querySelector("h2").textContent = tr("📱 Toàn màn hình & chống thoát app", "📱 Full screen & staying in the app");
    card.querySelector(".intro").textContent = tr(
      "Ẩn thanh địa chỉ và các nút của trình duyệt để bé không bấm nhầm sang tab khác.",
      "Hide the browser's address bar and buttons so your child doesn't tap into other tabs.");

    // Full screen on every tap (where the browser supports it)
    const fsRow = card.querySelector(".fs-row");
    fsRow.querySelector("b").textContent = tr("⛶ Tự bật toàn màn hình mỗi khi bé chạm", "⛶ Go full screen whenever your child taps");
    fsRow.classList.toggle("hide", !Kiosk.canFullscreen);
    optionButtons($("paFs"), ONOFF(), v => v === Kiosk.fullscreen, v => { Kiosk.setFullscreen(v); renderKiosk(card); });
    card.querySelector(".l-back").textContent = tr("↩️ Nút Quay lại chỉ về màn hình chính, không thoát app",
                                                   "↩️ Back button returns to the home screen instead of leaving");
    optionButtons($("paBack"), ONOFF(), v => v === Kiosk.holdBack, v => { Kiosk.setHoldBack(v); renderKiosk(card); });

    const st = Kiosk.status();
    const ok = $("paFsOk");
    ok.classList.toggle("hide", !st.installed && !st.fullscreen);
    ok.textContent = st.installed
      ? tr("✅ App đang chạy như ứng dụng đã cài, không có thanh trình duyệt.", "✅ Running as an installed app, with no browser bar.")
      : tr("✅ Đang ở chế độ toàn màn hình.", "✅ Full screen is on.");

    const actions = $("paFsActions");
    // Always offered until the app is installed: the browser's own install dialog when it has one
    // (Chrome/Edge on Android), otherwise the step-by-step guide below (iPhone, other browsers).
    if (!st.installed) {
      const b = document.createElement("button");
      b.textContent = tr("📲 Cài app ra màn hình chính", "📲 Install on the home screen");
      b.addEventListener("click", async () => {
        sfx.tap();
        if (Kiosk.canInstall()) { await Kiosk.install(); renderKiosk(card); return; }
        const help = $("paInstallHelp");
        help.open = true;
        help.scrollIntoView({ behavior: "smooth", block: "center" });
        animate(help, "bounce");
      });
      actions.appendChild(b);
    }
    if (Kiosk.canFullscreen && !st.fullscreen && !st.installed) {
      const b = document.createElement("button");
      b.textContent = tr("⛶ Bật toàn màn hình ngay", "⛶ Go full screen now");
      b.addEventListener("click", () => { sfx.tap(); Kiosk.enterFullscreen(); setTimeout(() => renderKiosk(card), 500); });
      actions.appendChild(b);
    }

    // How to install (no browser bar at all) — the only way on iPhone
    const ios = Kiosk.isIOS;
    const install = $("paInstallHelp");
    install.open = ios && !st.installed;
    install.querySelector("summary").textContent = tr("📲 Cài app ra màn hình chính (khuyên dùng)", "📲 Add the app to the home screen (recommended)");
    install.querySelector(".steps").innerHTML = "";
    install.querySelector(".steps").append(steps(ios
      ? [tr("Mở trang bằng Safari.", "Open this page in Safari."),
         tr("Bấm nút Chia sẻ (ô vuông có mũi tên ⬆️).", "Tap the Share button (square with an arrow ⬆️)."),
         tr("Chọn \"Thêm vào MH chính\" rồi bấm \"Thêm\".", "Choose \"Add to Home Screen\", then \"Add\"."),
         tr("Từ nay mở app bằng biểu tượng 🐣 Bé Vui Học: app chạy không có thanh Safari.", "From now on open it from the 🐣 icon: no Safari bar.")]
      : [tr("Mở trang bằng Chrome.", "Open this page in Chrome."),
         tr("Bấm menu ⋮ ở góc trên.", "Tap the ⋮ menu at the top."),
         tr("Chọn \"Cài đặt ứng dụng\" hoặc \"Thêm vào màn hình chính\".", "Choose \"Install app\" or \"Add to Home screen\"."),
         tr("Mở app bằng biểu tượng 🐣 Bé Vui Học: app chạy toàn màn hình.", "Open it from the 🐣 icon: it runs full screen.")]));

    // Locking the phone inside the app — built into the phone, the only way to block it completely
    const lock = $("paLockHelp");
    lock.querySelector("summary").textContent = tr("🔐 Khóa điện thoại trong app (chặn hoàn toàn)", "🔐 Lock the phone to this app (blocks everything)");
    const note = document.createElement("p");
    note.textContent = tr("Trang web không thể tự chặn nút Home hay vuốt thoát. Tính năng có sẵn của điện thoại làm được việc này:",
                          "A web page can't block the Home button or swipe gestures. Your phone has a built-in feature for that:");
    lock.querySelector(".steps").innerHTML = "";
    lock.querySelector(".steps").append(note, steps(ios
      ? [tr("Cài đặt → Trợ năng → Truy cập được hướng dẫn → bật lên.", "Settings → Accessibility → Guided Access → turn it on."),
         tr("Mở Bé Vui Học, bấm nhanh 3 lần nút sườn (hoặc nút Home) → Bắt đầu.", "Open the app, triple-click the side (or Home) button → Start."),
         tr("Muốn thoát: bấm 3 lần nút sườn và nhập mật mã.", "To leave: triple-click again and enter your passcode.")]
      : [tr("Cài đặt → Bảo mật (Samsung: Bảo mật và quyền riêng tư → Cài đặt bảo mật khác) → Ghim ứng dụng → bật lên.",
            "Settings → Security (Samsung: Security and privacy → Other security settings) → Pin app / Screen pinning → turn on."),
         tr("Mở Bé Vui Học, mở màn hình Đa nhiệm, bấm vào biểu tượng app → Ghim.", "Open the app, open Recent apps, tap the app icon → Pin."),
         tr("Muốn thoát: giữ cùng lúc nút Quay lại và Đa nhiệm.", "To leave: hold Back and Recent apps together.")]));
  }

  // Keep the card's "Full screen is on" line in step with the browser
  ["fullscreenchange", "webkitfullscreenchange"].forEach(ev => document.addEventListener(ev, () => {
    const card = document.querySelector(".pa-kiosk");
    if (current === "parents" && card) renderKiosk(card);
  }));

  function steps(lines) {
    const ol = document.createElement("ol");
    lines.forEach(t => { const li = document.createElement("li"); li.textContent = t; ol.appendChild(li); });
    return ol;
  }

  /** "Played 12 of 30 min" or "Locked until 15:40 [Unlock now]" — refreshed every second. */
  function renderStatus() {
    const box = $("paStatus");
    if (!box) return;
    const st = ScreenTime.status();
    // Rebuild only when something visible changed, so a tap on the button is never lost mid-click
    const sig = [mode, st.locked, st.lockedUntil, Math.floor(st.usedMs / 60000), ScreenTime.limit].join("|");
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.classList.toggle("locked", st.locked);
    box.classList.toggle("hide", !st.locked && !ScreenTime.limit);
    box.innerHTML = "";
    const text = document.createElement("span");
    const btn = document.createElement("button");
    if (st.locked) {
      text.textContent = tr(`🔒 App đang nghỉ, tự mở lại lúc ${ScreenTime.clock(st.lockedUntil)}`,
                            `🔒 On a break, opens again at ${ScreenTime.clock(st.lockedUntil)}`);
      btn.textContent = tr("🔓 Mở khóa ngay", "🔓 Unlock now");
      btn.addEventListener("click", () => { sfx.win(); ScreenTime.unlockNow(); renderStatus(); });
    } else {
      const used = Math.floor(st.usedMs / 60000);
      text.textContent = tr(`⏳ Lượt này bé đã chơi ${used}/${ScreenTime.limit} phút`, `⏳ Played ${used} of ${ScreenTime.limit} min this session`);
      btn.textContent = tr("🔄 Tính lại từ đầu", "🔄 Restart the timer");
      btn.addEventListener("click", () => { sfx.tap(); ScreenTime.resetTimer(); renderStatus(); });
    }
    box.append(text, btn);
  }
  setInterval(() => { if (current === "parents") renderStatus(); }, 1000);

  GAMES.parents = { title: ["Góc bố mẹ", "Parents' corner"], start: render };
})();
