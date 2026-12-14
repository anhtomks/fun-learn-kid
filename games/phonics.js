/* 🔊 Âm đầu — First sounds
   "Which picture starts with B?" — pick the right picture out of three.
   After 6 right answers a second kind of question mixes in: "Which letter does 🐮 start with?"
   Vietnamese words (VI and VI+EN modes) use single first letters only (no ch/nh/ng/ph/th/tr…),
   which is how first grade starts; English mode uses English words. */
(() => {
  const VI_WORDS = {
    A: [["áo", "👕"]], B: [["bò", "🐮"], ["bút", "✏️"], ["bánh", "🎂"]], C: [["cá", "🐟"], ["cua", "🦀"], ["cam", "🍊"], ["cây", "🌳"]],
    D: [["dê", "🐐"], ["dưa", "🍉"], ["dù", "☂️"]], "Đ": [["đèn", "💡"], ["đồng hồ", "⏰"], ["đàn", "🎹"]], E: [["em bé", "👶"]],
    "Ê": [["ếch", "🐸"]], G: [["gà", "🐔"], ["gấu", "🐻"], ["gạo", "🍚"]], H: [["hoa", "🌸"], ["hổ", "🐯"], ["heo", "🐷"], ["hươu", "🦌"]],
    K: [["kem", "🍦"], ["kéo", "✂️"], ["kính", "👓"]], L: [["lê", "🍐"], ["lá", "🍃"], ["lửa", "🔥"]],
    M: [["mèo", "🐱"], ["mũ", "🎩"], ["mưa", "🌧️"], ["mây", "☁️"]], N: [["nón", "👒"], ["nấm", "🍄"], ["nến", "🕯️"]],
    O: [["ong", "🐝"]], "Ô": [["ốc", "🐌"]], "Ơ": [["ớt", "🌶️"]], R: [["rùa", "🐢"], ["rắn", "🐍"], ["rau", "🥬"]],
    S: [["sao", "⭐"], ["sữa", "🥛"], ["sách", "📖"], ["sóc", "🐿️"]], T: [["táo", "🍎"], ["tàu", "🚂"], ["tôm", "🦐"], ["tai", "👂"]],
    V: [["voi", "🐘"], ["vịt", "🦆"], ["váy", "👗"]], X: [["xe", "🚗"], ["xoài", "🥭"]],
  };
  const EN_WORDS = {
    A: [["apple", "🍎"], ["ant", "🐜"], ["airplane", "✈️"]], B: [["ball", "⚽"], ["bear", "🐻"], ["banana", "🍌"], ["bus", "🚌"]],
    C: [["cat", "🐱"], ["car", "🚗"], ["cake", "🎂"], ["cow", "🐮"]], D: [["dog", "🐶"], ["duck", "🦆"], ["drum", "🥁"]],
    E: [["egg", "🥚"], ["elephant", "🐘"]], F: [["fish", "🐟"], ["frog", "🐸"], ["fox", "🦊"], ["flower", "🌸"]],
    G: [["grapes", "🍇"], ["goat", "🐐"], ["gift", "🎁"]], H: [["hat", "🎩"], ["horse", "🐴"], ["house", "🏠"]],
    K: [["kite", "🪁"], ["key", "🔑"], ["koala", "🐨"]], L: [["lion", "🦁"], ["lemon", "🍋"], ["leaf", "🍃"]],
    M: [["moon", "🌙"], ["monkey", "🐵"], ["milk", "🥛"]], P: [["pig", "🐷"], ["pizza", "🍕"], ["panda", "🐼"]],
    R: [["rabbit", "🐰"], ["rainbow", "🌈"], ["rocket", "🚀"]], S: [["sun", "☀️"], ["star", "⭐"], ["snake", "🐍"], ["sock", "🧦"]],
    T: [["tree", "🌳"], ["tiger", "🐯"], ["train", "🚂"]], W: [["whale", "🐳"], ["watermelon", "🍉"]], Z: [["zebra", "🦓"]],
  };
  let question = ["", ""];
  let lastLetter = null, locked = false;

  const english = () => mode === "en";
  const words = () => english() ? EN_WORDS : VI_WORDS;
  /** How a letter is read: Vietnamese school names ("Bờ") or the English letter. */
  const letterName = L => english() ? L : ((ABC_VI.find(x => x.L === L) || {}).name || L);
  const sayOne = (text, onDone) => say([{ vi: english() ? "" : text, en: english() ? text : "" }], onDone, english() ? "en" : "vi");

  addStyle(`
    .ph-body { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 28px; flex-wrap: wrap; padding: 6px; }
    .ph-letter { font-size: min(150px, 24vh); font-weight: 800; line-height: 1; color: #ff5a5a; background: var(--card); border-radius: 32px;
      box-shadow: var(--shadow); padding: 10px 26px; }
    .ph-pic { font-size: min(150px, 24vh); line-height: 1; background: var(--card); border-radius: 32px; box-shadow: var(--shadow); padding: 14px 22px; }
    .ph-choices { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
    .ph-choice { width: min(150px, 24vw, 26vh); aspect-ratio: 1; border-radius: 26px; background: var(--card); box-shadow: 0 6px 0 rgba(59,47,74,.18);
      display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: min(70px, 11vw, 12vh); line-height: 1; }
    .ph-choice small { font-size: 17px; font-weight: 800; margin-top: 4px; min-height: 1.2em; }
    .ph-choice.letter { font-weight: 800; color: #3d8bff; }
    .ph-choice.right { outline: 5px solid #7bd88f; }
  `);

  addScreen("phonics", `
    <div class="prompt-row">
      <button class="round speak-btn" id="phSpeak" aria-label="Đọc lại">🔊</button>
      <div class="prompt" id="phPrompt"></div>
    </div>
    <div class="ph-body" id="phBody"></div>`);
  $("phSpeak").addEventListener("click", () => { animate($("phSpeak"), "bounce"); ask(); });

  function ask() {
    $("phPrompt").textContent = question[0];   // one language only (see english())
    $("phSpeak").classList.add("talking");
    sayOne(question[0], () => $("phSpeak").classList.remove("talking"));
  }

  function start() {
    locked = false;
    const table = words();
    const letter = pickFresh(Object.keys(table), lastLetter);
    lastLetter = letter;
    const [word, pic] = table[letter][rand(table[letter].length)];
    const others = shuffle(Object.keys(table).filter(l => l !== letter)).slice(0, 2);
    const wins = (profile && profile.stats.wins.phonics) || 0;
    const reverse = wins >= 6 && Math.random() < 0.4;
    const body = $("phBody");
    body.innerHTML = "";
    const choices = document.createElement("div");
    choices.className = "ph-choices";

    if (!reverse) {
      // Letter shown, pick the picture
      question = [english() ? `Which picture starts with ${letter}?` : `Hình nào bắt đầu bằng chữ ${letterName(letter)}?`];
      const big = document.createElement("div");
      big.className = "ph-letter";
      big.textContent = letter + letter.toLowerCase();
      body.appendChild(big);
      const options = shuffle([{ letter, word, pic }, ...others.map(l => { const w = table[l][rand(table[l].length)]; return { letter: l, word: w[0], pic: w[1] }; })]);
      options.forEach(o => choices.appendChild(choiceButton(o.pic, o, letter, word)));
    } else {
      // Picture shown, pick the letter
      question = [english() ? `Which letter does ${word} start with?` : `${capFirst(word)} bắt đầu bằng chữ nào?`];
      const big = document.createElement("div");
      big.className = "ph-pic";
      big.textContent = pic;
      body.appendChild(big);
      shuffle([letter, ...others]).forEach(l => {
        const b = choiceButton(l + l.toLowerCase(), { letter: l, word: null, pic: null }, letter, word);
        b.classList.add("letter");
        choices.appendChild(b);
      });
    }
    body.appendChild(choices);
    ask();
  }

  function choiceButton(face, option, letter, word) {
    const b = document.createElement("button");
    b.className = "ph-choice";
    b.innerHTML = `<span></span><small></small>`;
    b.querySelector("span").textContent = face;
    b.addEventListener("click", () => {
      if (locked) return;
      const ok = option.letter === letter;
      if (option.word) b.querySelector("small").textContent = capFirst(option.word);   // show the word once tapped
      const sentence = english() ? `${capFirst(word)} starts with ${letter}.` : `${capFirst(word)} bắt đầu bằng chữ ${letterName(letter)}.`;
      if (ok) {
        locked = true;
        b.classList.add("right");
        sfx.win(); confetti(); addStar();
        const [pv, pe] = PRAISE[rand(PRAISE.length)];
        sayOne(`${english() ? pe : pv} ${sentence}`, () => setTimeout(() => { if (current === "phonics") start(); }, 500));
        // counts as a right answer (rewards, today's path, Mít)
        addWin("phonics");
        if (window.Path) Path.note("phonics", "wins");
        Mit.cheer();
      } else {
        sfx.oops(); animate(b, "shake");
        const theirs = option.word
          ? (english() ? `${capFirst(option.word)} starts with ${option.letter}.` : `${capFirst(option.word)} bắt đầu bằng chữ ${letterName(option.letter)}.`)
          : (english() ? `That's ${option.letter}.` : `Đây là chữ ${letterName(option.letter)}.`);
        sayOne(`${theirs} ${english() ? RETRY[1] : RETRY[0]}`);
      }
    });
    return b;
  }

  GAMES.phonics = { title: ["Âm đầu", "First sounds"], start, ownIntro: true };
})();
