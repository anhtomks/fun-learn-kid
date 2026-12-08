/* 🪥 Thói quen hằng ngày — Daily habits
   Step-by-step routines (brush teeth, wash hands, bedtime). Step types:
   - tap:   tap the glowing object
   - scrub: rub the germs 🦠 away with a finger
   Plus a weekly habit calendar for parents (stored in each child's progress). */
(() => {
  const ROUTINES = [
    { id: "teeth", e: "🪥", vi: "Đánh răng", en: "Brush teeth", hero: "😁", steps: [
      { type: "tap", item: "🪥", vi: "Lấy bàn chải đánh răng nào!", en: "Pick up your toothbrush!" },
      { type: "tap", item: "🧴", vi: "Bóp một chút kem đánh răng.", en: "Squeeze a little toothpaste." },
      { type: "scrub", tool: "🪥", germs: 6, vi: "Chải răng thật sạch cho hết vi khuẩn nhé!", en: "Brush away all the germs!" },
      { type: "tap", item: "🥛", vi: "Súc miệng bằng nước sạch.", en: "Rinse with clean water." },
    ], done: ["Răng trắng sáng rồi!", "Shiny clean teeth!"] },
    { id: "hands", e: "🧼", vi: "Rửa tay", en: "Wash hands", hero: "🙌", steps: [
      { type: "tap", item: "🚰", vi: "Mở vòi nước.", en: "Turn on the tap." },
      { type: "tap", item: "🧼", vi: "Xoa xà phòng lên tay.", en: "Put soap on your hands." },
      { type: "scrub", tool: "🫧", germs: 8, vi: "Chà tay thật kỹ, cả kẽ ngón tay nhé!", en: "Scrub, scrub, scrub!" },
      { type: "tap", item: "🚰", vi: "Rửa sạch xà phòng.", en: "Rinse off the soap." },
      { type: "tap", item: "🧻", vi: "Lau khô tay.", en: "Dry your hands." },
    ], done: ["Tay sạch thơm rồi!", "Clean hands!"] },
    { id: "bed", e: "🛏️", vi: "Đi ngủ", en: "Bedtime", hero: "🧒", steps: [
      { type: "tap", item: "👕", vi: "Thay đồ ngủ.", en: "Put on your pajamas." },
      { type: "tap", item: "🪥", vi: "Đánh răng trước khi ngủ.", en: "Brush your teeth." },
      { type: "tap", item: "📖", vi: "Nghe bố mẹ kể một câu chuyện.", en: "Listen to a bedtime story." },
      { type: "tap", item: "🧸", vi: "Ôm gấu bông.", en: "Hug your teddy." },
      { type: "tap", item: "💡", vi: "Tắt đèn đi ngủ.", en: "Turn off the light.", night: true },
    ], done: ["Chúc bé ngủ ngon!", "Good night!"] },
  ];
  const HABITS = [
    { id: "brushAM", e: "🪥", vi: "Đánh răng buổi sáng", en: "Brush teeth (morning)" },
    { id: "brushPM", e: "🌙", vi: "Đánh răng buổi tối", en: "Brush teeth (evening)" },
    { id: "hands", e: "🧼", vi: "Rửa tay trước khi ăn", en: "Wash hands before eating" },
    { id: "toys", e: "🧸", vi: "Cất đồ chơi", en: "Tidy up toys" },
    { id: "sleep", e: "🛏️", vi: "Đi ngủ đúng giờ", en: "Bed on time" },
  ];
  const CAL = { id: "calendar", e: "📅", vi: "Lịch của bé", en: "Habit chart" };
  const TABS = [...ROUTINES, CAL];
  const DAYS_VI = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const DAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  let tab = ROUTINES[0];
  let stepIndex = 0;
  let weekOffset = 0;

  addStyle(`
    .rt-body { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .rt-stage { position: relative; flex: 1; min-height: 0; width: 100%; max-width: 760px; border-radius: 28px;
      background: linear-gradient(#e8f7ff, #fff); box-shadow: var(--shadow); display: flex; align-items: center;
      justify-content: center; gap: 6%; overflow: hidden; touch-action: none; transition: background .6s; }
    .rt-stage.night { background: linear-gradient(#1f2150, #3c3a78); }
    .rt-hero { position: relative; font-size: min(30vh, 220px, 38vw); line-height: 1; }
    .rt-item { font-size: min(16vh, 120px, 20vw); line-height: 1; background: #fff; border-radius: 28px; padding: 14px;
      box-shadow: var(--shadow); animation: pulse 1.1s ease-in-out infinite; }
    .rt-germ { position: absolute; font-size: min(7vh, 50px); transform: translate(-50%, -50%); transition: transform .25s, opacity .25s; pointer-events: none; }
    .rt-germ.gone { transform: translate(-50%, -50%) scale(0); opacity: 0; }
    .rt-tool { position: absolute; font-size: 64px; pointer-events: none; transform: translate(-50%, -50%) rotate(-20deg); display: none; }
    .rt-fx { position: absolute; font-size: 44px; pointer-events: none; animation: rt-up 1s forwards; }
    @keyframes rt-up { to { transform: translateY(-80px); opacity: 0; } }
    .rt-steps { display: flex; gap: 8px; }
    .rt-steps i { width: 16px; height: 16px; border-radius: 50%; background: #e5dccb; }
    .rt-steps i.on { background: var(--c4); }
    .rt-cal { flex: 1; min-height: 0; overflow: auto; width: 100%; max-width: 860px; }
    .rt-cal table { width: 100%; border-collapse: separate; border-spacing: 6px; }
    .rt-cal th { font-size: 16px; color: var(--muted); }
    .rt-cal th.today { color: var(--ink); text-decoration: underline; }
    .rt-cal td.h { font-size: 17px; font-weight: 700; text-align: left; white-space: nowrap; }
    .rt-cal td.c button { width: 100%; min-width: 40px; height: 48px; border-radius: 14px; background: #fff; box-shadow: var(--shadow); font-size: 24px; }
    .rt-cal td.c button.on { background: var(--c3); }
    .rt-cal-head { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 20px; font-weight: 800; }
    @media (max-width: 600px) { .rt-cal td.h { font-size: 13px; white-space: normal; } .rt-cal td.c button { min-width: 30px; height: 38px; font-size: 18px; } }
  `);

  addScreen("routine", `
    <div class="tabs" id="rtTabs"></div>
    <div class="prompt-row">
      <button class="round speak-btn" id="rtSpeak" aria-label="Đọc lại">🔊</button>
      <div class="prompt" id="rtPrompt"></div>
    </div>
    <div class="rt-body" id="rtBody"></div>`);

  let question = ["", ""];
  $("rtSpeak").addEventListener("click", () => { animate($("rtSpeak"), "bounce"); askQuestion("rtSpeak", ...question); });

  function start() {
    renderTabs($("rtTabs"), TABS, tab, t => { tab = t; start(); });
    if (tab === CAL) showCalendar(); else { stepIndex = 0; showStep(); }
  }

  function ask(vi, en) { question = [vi, en]; label($("rtPrompt"), vi, en); askQuestion("rtSpeak", vi, en); }

  /* ---------- Routine steps ---------- */
  function showStep() {
    $("rtSpeak").parentElement.classList.remove("hide");
    const r = tab, step = r.steps[stepIndex];
    ask(step.vi, step.en);
    const body = $("rtBody");
    body.innerHTML = `<div class="rt-stage" id="rtStage"></div><div class="rt-steps">${r.steps.map((_, i) => `<i class="${i < stepIndex ? "on" : ""}"></i>`).join("")}</div>`;
    const stage = $("rtStage");
    const hero = document.createElement("div");
    hero.className = "rt-hero";
    hero.textContent = r.hero;
    stage.appendChild(hero);

    if (step.type === "tap") {
      const item = document.createElement("button");
      item.className = "rt-item";
      item.textContent = step.item;
      item.setAttribute("aria-label", step.en);
      item.addEventListener("click", () => {
        sfx.pop();
        item.style.animation = "none";
        animate(item, "bounce");
        effect(stage, item, step);
        if (step.night) stage.classList.add("night");
        setTimeout(nextStep, step.night ? 900 : 650);
      }, { once: true });
      stage.appendChild(item);
    } else scrubStep(stage, hero, step);
  }

  /** Little floating effect after a tap (water drops, bubbles, stars…). */
  function effect(stage, item, step) {
    const fx = { "🚰": "💧", "🧼": "🫧", "🥛": "💦", "🧻": "✨", "💡": "🌙", "📖": "💭", "🧸": "💖", "👕": "✨", "🪥": "✨", "🧴": "⚪" }[step.item] || "✨";
    const r = item.getBoundingClientRect(), s = stage.getBoundingClientRect();
    for (let k = 0; k < 3; k++) {
      const f = document.createElement("span");
      f.className = "rt-fx";
      f.textContent = fx;
      f.style.left = (r.left - s.left + r.width / 2 - 20 + (k - 1) * 30) + "px";
      f.style.top = (r.top - s.top) + "px";
      f.style.animationDelay = (k * 0.12) + "s";
      stage.appendChild(f);
    }
  }

  /** Germs sit on the hero; rubbing over a germ a few times makes it disappear. */
  function scrubStep(stage, hero, step) {
    const tool = document.createElement("div");
    tool.className = "rt-tool";
    tool.textContent = step.tool;
    stage.appendChild(tool);
    const sr = stage.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const germs = [];
    for (let k = 0; k < step.germs; k++) {
      const g = document.createElement("span");
      g.className = "rt-germ";
      g.textContent = "🦠";
      const x = hr.left - sr.left + hr.width * (0.18 + Math.random() * 0.64);
      const y = hr.top - sr.top + hr.height * (0.3 + Math.random() * 0.5);
      g.style.left = x + "px";
      g.style.top = y + "px";
      g.dataset.rubs = "0";
      stage.appendChild(g);
      germs.push({ el: g, x, y });
    }
    let left = germs.length;
    const radius = Math.max(36, hr.width * 0.16);
    const rub = e => {
      const x = e.clientX - sr.left, y = e.clientY - sr.top;
      tool.style.display = "block";
      tool.style.left = x + "px";
      tool.style.top = y + "px";
      germs.forEach(g => {
        if (g.el.classList.contains("gone") || Math.hypot(g.x - x, g.y - y) > radius) return;
        g.el.dataset.rubs = +g.el.dataset.rubs + 1;
        if (+g.el.dataset.rubs >= 4) {
          g.el.classList.add("gone");
          sfx.pop();
          if (--left === 0) { stage.removeEventListener("pointermove", rub); setTimeout(nextStep, 400); }
        }
      });
    };
    stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); rub(e); });
    stage.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") rub(e); });
  }

  function nextStep() {
    if (current !== "routine" || tab === CAL) return;
    stepIndex++;
    if (stepIndex < tab.steps.length) { showStep(); return; }
    // Routine finished
    const r = tab;
    $("rtBody").querySelectorAll(".rt-steps i").forEach(i => i.classList.add("on"));
    addWin("routine");
    praise(...r.done);
    setTimeout(() => {
      if (current !== "routine" || tab !== r) return;
      const stage = $("rtStage");
      if (stage) stage.insertAdjacentHTML("beforeend", `<div class="rt-item" style="position:absolute;bottom:16px;right:16px;font-size:44px;animation:none;padding:8px">🔁</div>`);
      const again = stage && stage.lastElementChild;
      if (again) again.addEventListener("click", () => { sfx.tap(); stepIndex = 0; showStep(); });
    }, 600);
  }

  /* ---------- Habit calendar (for parents) ---------- */
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function weekDays() {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + weekOffset * 7);
    return [...Array(7).keys()].map(i => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
  }
  function habitsOf(key) { return (profile && profile.habits && profile.habits[key]) || []; }

  function showCalendar() {
    ask("Bố mẹ đánh dấu ngôi sao khi bé làm được nhé!", "Parents: tap a star when your child does it!");
    const days = weekDays(), today = dayKey(new Date());
    const total = days.reduce((n, d) => n + habitsOf(dayKey(d)).length, 0);
    const body = $("rtBody");
    const fmt = d => `${d.getDate()}/${d.getMonth() + 1}`;
    body.innerHTML = `
      <div class="rt-cal-head">
        <button class="round" id="rtWeekPrev" aria-label="Tuần trước">◀️</button>
        <span>${fmt(days[0])} – ${fmt(days[6])} · ⭐ ${total}/${HABITS.length * 7}</span>
        <button class="round" id="rtWeekNext" aria-label="Tuần sau">▶️</button>
      </div>
      <div class="rt-cal"><table>
        <tr><th></th>${days.map((d, i) => `<th class="${dayKey(d) === today ? "today" : ""}">${(mode === "en" ? DAYS_EN : DAYS_VI)[i]}<br>${d.getDate()}</th>`).join("")}</tr>
        ${HABITS.map(h => `<tr><td class="h">${h.e} ${mode === "en" ? h.en : h.vi}</td>${days.map(d =>
          `<td class="c"><button data-day="${dayKey(d)}" data-h="${h.id}" aria-label="${h.en} ${dayKey(d)}"></button></td>`).join("")}</tr>`).join("")}
      </table></div>`;
    body.querySelectorAll("td.c button").forEach(b => {
      const on = habitsOf(b.dataset.day).includes(b.dataset.h);
      b.classList.toggle("on", on);
      b.textContent = on ? "⭐" : "";
      b.addEventListener("click", () => {
        if (!profile) return;
        updateProgress(p => {
          p.habits = p.habits || {};
          const list = p.habits[b.dataset.day] = p.habits[b.dataset.day] || [];
          const i = list.indexOf(b.dataset.h);
          if (i >= 0) list.splice(i, 1); else list.push(b.dataset.h);
        });
        const now = habitsOf(b.dataset.day).includes(b.dataset.h);
        if (now) { sfx.win(); const h = HABITS.find(x => x.id === b.dataset.h); speak(`${h.vi}. Giỏi quá!`, `${h.en}. Well done!`); }
        else sfx.tap();
        showCalendar();
      });
    });
    $("rtWeekPrev").addEventListener("click", () => { sfx.tap(); weekOffset--; showCalendar(); });
    $("rtWeekNext").addEventListener("click", () => { sfx.tap(); weekOffset++; showCalendar(); });
  }

  GAMES.routine = { title: ["Thói quen", "Daily habits"], start: () => { weekOffset = 0; start(); }, ownIntro: true };
})();
