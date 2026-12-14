/* 😊 Cảm xúc — Feelings
   - Đoán cảm xúc: "How is Mit feeling?" — Mít's face, pick the feeling.
   - Tình huống: a little story ("You dropped your ice cream") — pick the feeling, then Mít
     gives a tip for big feelings (hug someone, breathe, tell a grown-up).
   - Hít thở: breathe in and out with Mít, a circle grows and shrinks (5 breaths). */
(() => {
  const FEELINGS = {
    happy: { mood: "cheer", e: "😄", vi: "vui", en: "happy" },
    sad: { mood: "sad", e: "😢", vi: "buồn", en: "sad" },
    angry: { mood: "angry", e: "😠", vi: "giận", en: "angry" },
    scared: { mood: "scared", e: "😨", vi: "sợ", en: "scared" },
    surprised: { mood: "surprised", e: "😲", vi: "ngạc nhiên", en: "surprised" },
    sleepy: { mood: "sleepy", e: "😴", vi: "buồn ngủ", en: "sleepy" },
  };
  const TIPS = {
    sad: ["Khi buồn, bé có thể ôm bố mẹ nhé.", "When you feel sad, you can hug someone you love."],
    angry: ["Khi giận, mình hít thở thật sâu nhé.", "When you feel angry, take a big deep breath."],
    scared: ["Khi sợ, bé hãy nói với bố mẹ nhé.", "When you feel scared, tell a grown-up."],
    sleepy: ["Buồn ngủ thì mình đi ngủ thôi.", "When you're sleepy, it's time to rest."],
  };
  // [scene emoji, Vietnamese, English, feeling]
  const STORIES = [
    ["🎁", "Bé được tặng một món quà.", "You get a present.", "happy"],
    ["🤗", "Mẹ ôm bé thật chặt.", "Mom gives you a big hug.", "happy"],
    ["🎂", "Hôm nay là sinh nhật bé!", "It's your birthday today!", "happy"],
    ["🍦", "Bé làm rơi cây kem xuống đất.", "You drop your ice cream on the floor.", "sad"],
    ["🧸", "Gấu bông của bé bị rách.", "Your teddy bear is torn.", "sad"],
    ["👋", "Bạn thân chuyển đi nơi khác.", "Your best friend moves away.", "sad"],
    ["✋", "Bạn giật đồ chơi của bé.", "Someone grabs your toy.", "angry"],
    ["🧱", "Bạn làm đổ tháp bé vừa xếp.", "Someone knocks down your block tower.", "angry"],
    ["⛈️", "Trời tối và có tiếng sấm rất to.", "It's dark and the thunder is very loud.", "scared"],
    ["🐕", "Một chú chó to sủa ầm ĩ.", "A big dog barks very loudly.", "scared"],
    ["🌈", "Bé nhìn thấy cầu vồng thật to!", "You see a huge rainbow!", "surprised"],
    ["🎈", "Quả bóng bay bỗng nổ cái bụp!", "A balloon suddenly goes POP!", "surprised"],
    ["🌙", "Đã khuya rồi, bé chơi cả ngày.", "It's late and you played all day.", "sleepy"],
    ["🛏️", "Bé ngáp và mắt díp lại.", "You yawn and your eyes close.", "sleepy"],
  ];
  const TABS = [
    { id: "face", e: "😊", vi: "Đoán cảm xúc", en: "Guess the feeling" },
    { id: "story", e: "💭", vi: "Tình huống", en: "What would you feel?" },
    { id: "breathe", e: "🌬️", vi: "Hít thở", en: "Breathing" },
  ];
  let tab = TABS[0];
  let question = ["", ""];
  let lastFeeling = null, lastStory = null, locked = false;
  let breathTimer = null;

  addStyle(`
    .fe-body { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 24px; flex-wrap: wrap; padding: 6px; }
    .fe-face { width: min(240px, 34vh); height: min(240px, 34vh); }
    .fe-scene { font-size: min(130px, 22vh); line-height: 1; }
    .fe-choices { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
    .fe-choice { width: min(150px, 26vw); background: var(--card); border-radius: 24px; box-shadow: var(--shadow); padding: 10px;
      display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 20px; font-weight: 800; }
    .fe-choice .emo { font-size: 56px; line-height: 1; }
    .fe-choice .mitmini { width: 96px; height: 96px; }
    .fe-choice.right { outline: 5px solid #7bd88f; }
    .fe-breath { position: relative; width: min(320px, 50vh); height: min(320px, 50vh); display: grid; place-items: center; }
    .fe-circle { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(#c9ecff, #5ec8f2); transform: scale(.45);
      transition: transform 4s ease-in-out; }
    .fe-circle.in { transform: scale(1); }
    .fe-breath .mitc { position: relative; width: 44%; height: 44%; }
    .fe-breath-text { font-size: 30px; font-weight: 800; text-align: center; min-height: 1.3em; }
    @media (orientation: landscape) and (max-height: 500px) {
      .fe-face { width: 30vh; height: 30vh; } .fe-scene { font-size: 18vh; }
      .fe-choice { width: 120px; padding: 6px; font-size: 16px; } .fe-choice .emo { font-size: 40px; } .fe-choice .mitmini { width: 64px; height: 64px; }
      .fe-breath { width: 46vh; height: 46vh; } .fe-breath-text { font-size: 22px; }
    }
  `);

  addScreen("feelings", `
    <div class="tabs" id="feTabs"></div>
    <div class="prompt-row">
      <button class="round speak-btn" id="feSpeak" aria-label="Đọc lại">🔊</button>
      <div class="prompt" id="fePrompt"></div>
    </div>
    <div class="fe-body" id="feBody"></div>`);
  $("feSpeak").addEventListener("click", () => { animate($("feSpeak"), "bounce"); askQuestion("feSpeak", ...question); });

  function ask(vi, en) { question = [vi, en]; label($("fePrompt"), vi, en); askQuestion("feSpeak", vi, en); }

  function start() {
    clearTimeout(breathTimer);
    renderTabs($("feTabs"), TABS, tab, t => { tab = t; start(); });
    locked = false;
    if (tab.id === "breathe") breathing(); else quiz();
  }

  /** Three choices including the right one. */
  function choicesFor(right) {
    const others = shuffle(Object.keys(FEELINGS).filter(k => k !== right)).slice(0, 2);
    return shuffle([right, ...others]);
  }

  function quiz() {
    const body = $("feBody");
    body.innerHTML = "";
    let right, intro = null;
    if (tab.id === "face") {
      right = pickFresh(Object.keys(FEELINGS), lastFeeling);
      lastFeeling = right;
      const face = document.createElement("div");
      face.className = "fe-face";
      face.innerHTML = Mit.svg(FEELINGS[right].mood);
      body.appendChild(face);
      ask("Mít đang cảm thấy thế nào?", "How is Mit feeling?");
    } else {
      const story = pickFresh(STORIES, lastStory);
      lastStory = story;
      right = story[3];
      intro = story;
      const scene = document.createElement("div");
      scene.className = "fe-scene";
      scene.textContent = story[0];
      body.appendChild(scene);
      ask(`${story[1]} Bé cảm thấy thế nào?`, `${story[2]} How do you feel?`);
    }
    const box = document.createElement("div");
    box.className = "fe-choices";
    choicesFor(right).forEach(k => {
      const f = FEELINGS[k];
      const b = document.createElement("button");
      b.className = "fe-choice";
      // Guessing Mít's face: choices are emoji faces. Stories: choices are Mít's faces.
      b.innerHTML = tab.id === "face" ? `<span class="emo"></span><span class="nm"></span>` : `<span class="mitmini">${Mit.svg(f.mood)}</span><span class="nm"></span>`;
      if (tab.id === "face") b.querySelector(".emo").textContent = f.e;
      b.querySelector(".nm").textContent = capFirst(tr(f.vi, f.en));
      b.addEventListener("click", () => {
        if (locked) return;
        if (k === right) {
          locked = true;
          b.classList.add("right");
          addWin("feelings");
          const tip = TIPS[k];
          const who = tab.id === "face" ? ["Mít đang", "Mit is"] : ["Bé cảm thấy", "You feel"];
          nextRoundAfterPraise("feelings", start, `${who[0]} ${f.vi}.${tip ? " " + tip[0] : ""}`, `${who[1]} ${f.en}.${tip ? " " + tip[1] : ""}`);
        } else {
          sfx.oops(); animate(b, "shake");
          say([{ vi: `Đây là mặt ${f.vi}.`, en: `This face is ${f.en}.` }, { vi: RETRY[0], en: RETRY[1], key: "retry" }]);
        }
      });
      box.appendChild(b);
    });
    body.appendChild(box);
  }

  /* ---------- Breathing with Mít ---------- */
  function breathing() {
    ask("Hít thở cùng Mít nhé! Bé làm theo vòng tròn.", "Breathe with Mit! Follow the circle.");
    const body = $("feBody");
    body.innerHTML = `<div class="fe-breath"><div class="fe-circle"></div><div class="mitc">${Mit.svg("happy")}</div></div>
      <div><div class="fe-breath-text" id="feBreathText"></div><button class="btn-main" id="feBreathGo"></button></div>`;
    $("feBreathGo").textContent = tr("▶ Bắt đầu", "▶ Start");
    $("feBreathGo").addEventListener("click", () => { sfx.tap(); $("feBreathGo").classList.add("hide"); breathe(0); });
  }

  function breathe(n) {
    const circle = document.querySelector(".fe-circle"), text = $("feBreathText");
    if (!circle || current !== "feelings") return;
    if (n >= 5) {
      text.textContent = tr("Giỏi quá! Bé thấy bình tĩnh hơn chưa?", "Well done! Do you feel calmer?");
      document.querySelector(".fe-breath .mitc").innerHTML = Mit.svg("cheer");
      praise("Bé đã hít thở thật giỏi.", "Great breathing.");
      $("feBreathGo").textContent = tr("🔁 Thở lại", "🔁 Again");
      $("feBreathGo").classList.remove("hide");
      return;
    }
    circle.classList.add("in");
    text.textContent = tr("Hít vào… 🌬️", "Breathe in… 🌬️");
    speak("Hít vào", "Breathe in");
    breathTimer = setTimeout(() => {
      if (current !== "feelings") return;
      circle.classList.remove("in");
      text.textContent = tr("Thở ra… 😮‍💨", "Breathe out… 😮‍💨");
      speak("Thở ra", "Breathe out");
      breathTimer = setTimeout(() => breathe(n + 1), 4200);
    }, 4200);
  }

  GAMES.feelings = { title: ["Cảm xúc", "Feelings"], start, stop: () => clearTimeout(breathTimer), ownIntro: true };
})();
