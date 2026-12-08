/* 🎹 Nhạc cụ — Music
   Piano, xylophone and drums, all synthesized with Web Audio (no sound files).
   Song mode lights up the next key to press, for two public-domain tunes. */
(() => {
  const NOTES = [
    { f: 261.63, vi: "Đô", en: "C", color: "#ff6b6b" }, { f: 293.66, vi: "Rê", en: "D", color: "#ff9f43" },
    { f: 329.63, vi: "Mi", en: "E", color: "#feca57" }, { f: 349.23, vi: "Pha", en: "F", color: "#1dd1a1" },
    { f: 392.0, vi: "Son", en: "G", color: "#48dbfb" }, { f: 440.0, vi: "La", en: "A", color: "#54a0ff" },
    { f: 493.88, vi: "Si", en: "B", color: "#a55eea" }, { f: 523.25, vi: "Đô", en: "C", color: "#ff6b9d" },
  ];
  const SOLFEGE_EN = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Ti", "Do"];   // English sol-fa names under each key
  // Melodies as note indexes (0 = low Đô … 7 = high Đô). Both tunes are traditional / public domain.
  const SONGS = [
    { id: "twinkle", e: "⭐", vi: "Ngôi sao nhỏ", en: "Twinkle Twinkle", notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { id: "lamb", e: "🐑", vi: "Chú cừu nhỏ", en: "Little Lamb", notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0] },
  ];
  const DRUMS = [
    { id: "kick", e: "🥁", vi: "Trống lớn", en: "Big drum", color: "#ff8a80" },
    { id: "snare", e: "🪘", vi: "Trống nhỏ", en: "Small drum", color: "#ffd180" },
    { id: "cymbal", e: "💫", vi: "Chũm chọe", en: "Cymbal", color: "#fff59d" },
    { id: "block", e: "🪵", vi: "Cái mõ", en: "Wood block", color: "#bcaaa4" },
    { id: "bell", e: "🔔", vi: "Lục lạc", en: "Bells", color: "#b9f6ca" },
    { id: "clap", e: "👏", vi: "Vỗ tay", en: "Clap", color: "#b3e5fc" },
  ];
  const INSTRUMENTS = [
    { id: "piano", e: "🎹", vi: "Đàn piano", en: "Piano" },
    { id: "xylo", e: "🎼", vi: "Mộc cầm", en: "Xylophone" },
    { id: "drums", e: "🥁", vi: "Bộ trống", en: "Drums" },
  ];

  let inst = INSTRUMENTS[0];
  let song = null;
  let songPos = 0;

  /* ---------- Sounds ---------- */
  function out() { const c = vCtx(), g = c.createGain(); g.gain.value = 0.9; g.connect(c.destination); return [c, g]; }

  function pianoNote(f) {
    const [c, o] = out(), t = c.currentTime;
    [[1, 0.32], [2, 0.12], [3, 0.05]].forEach(([h, p]) => {
      const x = c.createOscillator(), g = c.createGain();
      x.type = h === 1 ? "triangle" : "sine";
      x.frequency.value = f * h;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(p, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      x.connect(g).connect(o); x.start(t); x.stop(t + 1.45);
    });
  }

  function xyloNote(f) {
    const [c, o] = out(), t = c.currentTime;
    [[2, 0.35, 0.9], [8, 0.06, 0.15]].forEach(([h, p, d]) => {   // bright wooden "tok" an octave up
      const x = c.createOscillator(), g = c.createGain();
      x.type = "sine";
      x.frequency.value = f * h / 2 * (h === 8 ? 1.5 : 1);
      g.gain.setValueAtTime(p, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      x.connect(g).connect(o); x.start(t); x.stop(t + d + 0.05);
    });
  }

  function drum(id) {
    const [c, o] = out(), t = c.currentTime + 0.01;
    if (id === "kick") {
      const x = c.createOscillator(), g = c.createGain();
      x.frequency.setValueAtTime(150, t);
      x.frequency.exponentialRampToValueAtTime(45, t + 0.35);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      x.connect(g).connect(o); x.start(t); x.stop(t + 0.5);
    } else if (id === "snare") {
      noiseAt(c, o, t, 0.2, 0.5, "bandpass", 1800, 0.7);
      oscAt(c, o, "triangle", 190, t, 0.12, 0.3);
    } else if (id === "cymbal") {
      noiseAt(c, o, t, 1.1, 0.35, "highpass", 6000, 0.5);
    } else if (id === "block") {
      const x = c.createOscillator(), g = c.createGain();
      x.frequency.value = 820;
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      x.connect(g).connect(o); x.start(t); x.stop(t + 0.15);
    } else if (id === "bell") {
      for (let k = 0; k < 4; k++) noiseAt(c, o, t + k * 0.06, 0.1, 0.3, "highpass", 7000, 1);
      VSOUND.bell(c, o, t, { n: 1 });
    } else if (id === "clap") {
      for (let k = 0; k < 3; k++) noiseAt(c, o, t + k * 0.015, 0.08, 0.6, "bandpass", 1200, 1.2);
    }
  }

  /* ---------- UI ---------- */
  addStyle(`
    .mu-body { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
    .mu-songs { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    .mu-songs button { background: var(--card); box-shadow: var(--shadow); border-radius: 20px; padding: 8px 16px; font-size: 18px; font-weight: 800; }
    .mu-songs button.on { background: var(--c3); outline: 3px solid var(--ink); }
    .mu-keys { display: flex; gap: 6px; width: 100%; max-width: 900px; height: min(52vh, 340px); }
    .mu-key { flex: 1; border-radius: 0 0 18px 18px; background: #fff; box-shadow: 0 8px 0 rgba(59,47,74,.18), inset 0 -18px 0 var(--k);
      display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 26px;
      font-size: 20px; font-weight: 800; transition: transform .05s; touch-action: none; }
    .mu-key small { font-size: 13px; color: var(--muted); }
    .mu-key.down { transform: translateY(5px); box-shadow: 0 3px 0 rgba(59,47,74,.18), inset 0 -18px 0 var(--k); background: #fff7e0; }
    .mu-key.next, .mu-bar.next { animation: mu-glow .9s ease-in-out infinite; }
    @keyframes mu-glow { 50% { box-shadow: 0 0 0 6px #ffd23f, 0 0 26px 10px #ffd23f; } }
    .mu-xylo { display: flex; gap: 10px; align-items: center; width: 100%; max-width: 900px; height: min(52vh, 340px); }
    .mu-bar { flex: 1; background: var(--k); border-radius: 16px; box-shadow: 0 8px 0 rgba(59,47,74,.18);
      display: flex; align-items: flex-end; justify-content: center; padding-bottom: 12px; color: #fff; font-size: 20px; font-weight: 800;
      text-shadow: 0 2px 0 rgba(0,0,0,.2); touch-action: none; position: relative; }
    .mu-bar::before, .mu-bar::after { content: ""; position: absolute; left: 50%; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: rgba(255,255,255,.7); }
    .mu-bar::before { top: 12%; } .mu-bar::after { bottom: 34%; }
    .mu-bar.down { transform: translateY(4px) scale(.98); }
    .mu-drums { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; width: 100%; max-width: 760px; }
    .mu-pad { aspect-ratio: 1.3; border-radius: 50%; background: var(--k); box-shadow: 0 10px 0 rgba(59,47,74,.22), inset 0 0 0 10px rgba(255,255,255,.5);
      display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 48px; line-height: 1; touch-action: none; }
    .mu-pad span { font-size: 17px; font-weight: 800; margin-top: 6px; }
    .mu-pad.down { transform: scale(.93); }
    .mu-note { position: absolute; font-size: 34px; pointer-events: none; animation: mu-up 1s forwards; z-index: 70; }
    @keyframes mu-up { to { transform: translateY(-90px); opacity: 0; } }
    @media (max-width: 600px) {
      .mu-key { font-size: 14px; padding-bottom: 22px; }
      .mu-key small { display: none; }
      .mu-bar { font-size: 14px; }
      .mu-drums { gap: 10px; }
      .mu-pad { font-size: 34px; }
      .mu-pad span { font-size: 12px; }
    }
  `);

  addScreen("music", `
    <div class="tabs" id="muTabs"></div>
    <div class="prompt" id="muPrompt"></div>
    <div class="mu-body" id="muBody"></div>`);

  function start() {
    renderTabs($("muTabs"), INSTRUMENTS, inst, t => { inst = t; song = null; start(); });
    const body = $("muBody");
    body.innerHTML = "";
    if (inst.id === "drums") { song = null; drumsUI(body); }
    else { songsBar(body); inst.id === "piano" ? pianoUI(body) : xyloUI(body); markNext(); }
    if (!song) label($("muPrompt"), "Chạm để chơi nhạc nào!", "Tap to make music!");
  }

  function songsBar(body) {
    const bar = document.createElement("div");
    bar.className = "mu-songs";
    const free = { id: "free", e: "✋", vi: "Chơi tự do", en: "Free play" };
    [free, ...SONGS].forEach(s => {
      const b = document.createElement("button");
      b.className = (song ? song === s : s === free) ? "on" : "";
      b.textContent = `${s.e} ${mode === "en" ? s.en : s.vi}`;
      b.addEventListener("click", () => {
        sfx.tap();
        song = s === free ? null : s;
        songPos = 0;
        start();
        if (song) {
          label($("muPrompt"), `Bài "${song.vi}": bấm phím đang sáng nhé!`, `"${song.en}": press the glowing key!`);
          speak(`Bài ${song.vi}. Bấm phím đang sáng nhé!`, `${song.en}. Press the glowing key!`);
        }
      });
      bar.appendChild(b);
    });
    body.appendChild(bar);
  }

  /** Bind a key/bar/pad so several fingers can play at once. */
  function playable(el, play) {
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      el.classList.add("down");
      play();
      floatNote(el);
    });
    const up = () => el.classList.remove("down");
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("pointercancel", up);
  }

  function floatNote(el) {
    const n = document.createElement("span");
    n.className = "mu-note";
    n.textContent = ["🎵", "🎶", "✨"][rand(3)];
    const r = el.getBoundingClientRect();
    n.style.left = (r.left + r.width / 2 - 16) + "px";
    n.style.top = (r.top + 10) + "px";
    n.style.position = "fixed";
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 1000);
  }

  function pianoUI(body) {
    const row = document.createElement("div");
    row.className = "mu-keys";
    NOTES.forEach((nt, i) => {
      const k = document.createElement("button");
      k.className = "mu-key";
      k.style.setProperty("--k", nt.color);
      k.dataset.i = i;
      k.innerHTML = `<span></span><small></small>`;
      k.querySelector("span").textContent = mode === "en" ? nt.en : nt.vi;
      k.querySelector("small").textContent = mode === "en" ? SOLFEGE_EN[i] : nt.en;
      playable(k, () => { pianoNote(nt.f); songStep(i); });
      row.appendChild(k);
    });
    body.appendChild(row);
  }

  function xyloUI(body) {
    const row = document.createElement("div");
    row.className = "mu-xylo";
    NOTES.forEach((nt, i) => {
      const b = document.createElement("button");
      b.className = "mu-bar";
      b.style.setProperty("--k", nt.color);
      b.style.height = (100 - i * 6) + "%";
      b.dataset.i = i;
      b.textContent = mode === "en" ? nt.en : nt.vi;
      playable(b, () => { xyloNote(nt.f); songStep(i); });
      row.appendChild(b);
    });
    body.appendChild(row);
  }

  function drumsUI(body) {
    const grid = document.createElement("div");
    grid.className = "mu-drums";
    DRUMS.forEach(d => {
      const p = document.createElement("button");
      p.className = "mu-pad";
      p.style.setProperty("--k", d.color);
      p.innerHTML = `${d.e}<span></span>`;
      p.querySelector("span").textContent = mode === "en" ? d.en : d.vi;
      playable(p, () => drum(d.id));
      grid.appendChild(p);
    });
    body.appendChild(grid);
  }

  /* ---------- Song mode ---------- */
  function markNext() {
    document.querySelectorAll("#muBody .next").forEach(x => x.classList.remove("next"));
    if (!song) return;
    const el = document.querySelector(`#muBody [data-i="${song.notes[songPos]}"]`);
    if (el) el.classList.add("next");
  }

  function songStep(i) {
    if (!song || i !== song.notes[songPos]) return;
    songPos++;
    if (songPos < song.notes.length) { markNext(); return; }
    const s = song;
    song = null;
    markNext();
    addWin("music");
    setTimeout(() => praise(`Bé đã chơi xong bài ${s.vi}!`, `You played ${s.en}!`), 700);
    setTimeout(() => { if (current === "music") start(); }, 1500);
  }

  GAMES.music = { title: ["Nhạc cụ", "Music"], start: () => { song = null; start(); } };
})();
