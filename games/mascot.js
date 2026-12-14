/* 🐯 Mít — the app's tiger buddy (an original drawing made in code)
   window.Mit:
   - Mit.svg(mood, { hat })  SVG markup. Moods: happy, cheer, sad, angry, scared, surprised, sleepy
   - Mit.cheer(vi, en)       pop up in the corner, jump and say something (used after every praise)
   - Mit.say(vi, en, mood)   pop up and talk
   - Mit.NAME                ["Mít", "Mit"]
   The hat comes from the child's rewards (games/rewards.js sets profile.mascot.hat). */
(() => {
  const NAME = ["Mít", "Mit"];
  const INK = "#3b2f4a", FUR = "#ff9f43", MUZZLE = "#fff7ec";

  const EYES = {
    happy: `<ellipse cx="74" cy="100" rx="9" ry="12" fill="${INK}"/><ellipse cx="126" cy="100" rx="9" ry="12" fill="${INK}"/>
            <circle cx="77" cy="95" r="3.5" fill="#fff"/><circle cx="129" cy="95" r="3.5" fill="#fff"/>`,
    cheer: `<path d="M63 104 q11 -14 22 0 M115 104 q11 -14 22 0" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`,
    sad: `<ellipse cx="74" cy="103" rx="8" ry="10" fill="${INK}"/><ellipse cx="126" cy="103" rx="8" ry="10" fill="${INK}"/>
          <circle cx="76" cy="99" r="3" fill="#fff"/><circle cx="128" cy="99" r="3" fill="#fff"/>
          <path d="M62 86 q10 -8 22 -6 M138 86 q-10 -8 -22 -6" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M134 114 q5 8 0 12 q-5 -4 0 -12 z" fill="#5ec8f2"/>`,
    angry: `<ellipse cx="74" cy="103" rx="8" ry="9" fill="${INK}"/><ellipse cx="126" cy="103" rx="8" ry="9" fill="${INK}"/>
            <path d="M60 84 l24 9 M140 84 l-24 9" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    scared: `<circle cx="74" cy="100" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="126" cy="100" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>
             <circle cx="74" cy="102" r="4.5" fill="${INK}"/><circle cx="126" cy="102" r="4.5" fill="${INK}"/>
             <path d="M60 80 q12 -8 24 -2 M140 80 q-12 -8 -24 -2" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    surprised: `<circle cx="74" cy="99" r="11" fill="${INK}"/><circle cx="126" cy="99" r="11" fill="${INK}"/>
                <circle cx="78" cy="94" r="4" fill="#fff"/><circle cx="130" cy="94" r="4" fill="#fff"/>
                <path d="M62 78 q12 -10 24 -4 M138 78 q-12 -10 -24 -4" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    sleepy: `<path d="M63 101 q11 8 22 0 M115 101 q11 8 22 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
             <text x="160" y="40" font-size="26" font-weight="800" fill="#5ec8f2" font-family="Baloo 2, sans-serif">z</text>
             <text x="176" y="22" font-size="18" font-weight="800" fill="#5ec8f2" font-family="Baloo 2, sans-serif">z</text>`,
  };
  const SMILE = `<path d="M100 136 v6 M100 142 q-10 11 -19 2 M100 142 q10 11 19 2" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const OPEN = `<path d="M82 140 q18 26 36 0 z" fill="#b8344a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
                <path d="M90 150 q10 -6 20 0 q-10 9 -20 0 z" fill="#ff8fa3"/>`;
  const MOUTHS = {
    happy: SMILE, cheer: OPEN,
    sad: `<path d="M86 154 q14 -12 28 0" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    angry: `<path d="M84 150 q16 -6 32 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    scared: `<path d="M82 151 q5 -6 9 0 t9 0 t9 0 t9 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    surprised: `<ellipse cx="100" cy="150" rx="8" ry="10" fill="#b8344a" stroke="${INK}" stroke-width="3.5"/>`,
    sleepy: `<path d="M93 148 q7 5 14 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  };

  /** The tiger's head. "talk" draws both mouths; CSS swaps them while Mít speaks. */
  function svg(mood = "happy", { hat } = {}) {
    const eyes = EYES[mood] || EYES.happy;
    const mouth = mood === "talk" ? `<g class="m-closed">${SMILE}</g><g class="m-open">${OPEN}</g>` : (MOUTHS[mood] || SMILE);
    const hatSvg = hat ? `<text x="${hat.x ?? 100}" y="${hat.y ?? 34}" font-size="${hat.size ?? 58}" text-anchor="middle"
      font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${hat.e}</text>` : "";
    return `<svg class="mit" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${NAME[0]}">
      <circle cx="50" cy="58" r="26" fill="${FUR}" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="58" r="13" fill="#ffb3c1"/>
      <circle cx="150" cy="58" r="26" fill="${FUR}" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="58" r="13" fill="#ffb3c1"/>
      <ellipse cx="100" cy="112" rx="78" ry="70" fill="${FUR}" stroke="${INK}" stroke-width="4"/>
      <path d="M93 43 l7 20 l7 -20 z" fill="${INK}"/>
      <path d="M72 50 q-3 14 9 22 M128 50 q3 14 -9 22 M24 104 h18 M26 120 h15 M176 104 h-18 M174 120 h-15"
        stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="140" rx="44" ry="32" fill="${MUZZLE}"/>
      <circle cx="56" cy="130" r="9" fill="#ff8fa3" opacity=".55"/><circle cx="144" cy="130" r="9" fill="#ff8fa3" opacity=".55"/>
      <path d="M89 124 q11 -7 22 0 q-2 10 -11 12 q-9 -2 -11 -12 z" fill="#6b3a2a"/>
      ${eyes}${mouth}${hatSvg}
    </svg>`;
  }

  addStyle(`
    .mit { display: block; width: 100%; height: 100%; overflow: visible; }
    .mit .m-open { opacity: 0; }
    .talking .mit .m-open { animation: mit-mouth .32s steps(1) infinite; }
    .talking .mit .m-closed { animation: mit-mouth .32s steps(1) infinite reverse; }
    @keyframes mit-mouth { 0% { opacity: 1; } 50% { opacity: 0; } }
    #mitBuddy { position: fixed; left: 12px; bottom: 12px; z-index: 55; display: flex; align-items: flex-end; gap: 6px;
      pointer-events: none; transform: translateY(150%); transition: transform .35s cubic-bezier(.3,1.5,.5,1); }
    #mitBuddy.show { transform: none; }
    #mitBuddy .face { width: 96px; height: 96px; filter: drop-shadow(0 4px 0 rgba(59,47,74,.18)); }
    #mitBuddy.jump .face { animation: mit-jump .55s ease 2; }
    @keyframes mit-jump { 40% { transform: translateY(-26px) rotate(-6deg); } }
    #mitBuddy .bubble { background: #fff; border-radius: 18px 18px 18px 4px; box-shadow: var(--shadow); padding: 8px 14px;
      font-size: 18px; font-weight: 800; max-width: min(320px, 60vw); margin-bottom: 52px; }
    #mitBuddy .bubble:empty { display: none; }
    #mitBuddy .bubble button { pointer-events: auto; display: block; margin-top: 6px; background: var(--c4); border-radius: 14px;
      padding: 6px 14px; font-size: 18px; font-weight: 800; box-shadow: var(--shadow); }
    @media (orientation: landscape) and (max-height: 500px) { #mitBuddy .face { width: 70px; height: 70px; } #mitBuddy .bubble { margin-bottom: 36px; font-size: 15px; } }
  `);

  const buddy = document.createElement("div");
  buddy.id = "mitBuddy";
  buddy.innerHTML = `<div class="face"></div><div class="bubble"></div>`;
  document.body.appendChild(buddy);
  let hideTimer = null;

  /** The hat the current child chose for Mít (set in the rewards screen). */
  const currentHat = () => (window.Rewards && profile) ? Rewards.hatOf(profile) : null;

  /**
   * Show Mít in the corner for a moment.
   * opts: { mood, text: [vi, en], ms, action: { label: [vi, en], run } }
   */
  function popup({ mood = "cheer", text = null, ms = 2400, action = null } = {}) {
    clearTimeout(hideTimer);
    buddy.querySelector(".face").innerHTML = svg(mood, { hat: currentHat() });
    const bubble = buddy.querySelector(".bubble");
    bubble.innerHTML = "";
    if (text) bubble.textContent = tr(text[0], text[1]);
    if (action) {
      const b = document.createElement("button");
      b.textContent = tr(action.label[0], action.label[1]);
      b.addEventListener("click", () => { sfx.tap(); hide(); action.run(); });
      bubble.appendChild(b);
    }
    buddy.classList.remove("jump"); void buddy.offsetWidth;
    buddy.classList.add("show");
    if (mood === "cheer") buddy.classList.add("jump");
    hideTimer = setTimeout(hide, action ? ms * 3 : ms);
  }
  function hide() { buddy.classList.remove("show", "jump"); }

  // Mít celebrates every time the app praises the child.
  const plainPraise = praise;
  praise = function (...args) {
    plainPraise(...args);
    if (!["voices", "parents"].includes(current)) popup({ mood: "cheer" });
  };
  // Changing screens tucks Mít away, so the bubble never covers the next game.
  const plainGo = go;
  go = function (screen) { clearTimeout(hideTimer); hide(); plainGo(screen); };

  window.Mit = {
    NAME, svg, popup, hide,
    cheer: (vi, en) => popup({ mood: "cheer", text: vi ? [vi, en] : null }),
    say: (vi, en, mood = "happy") => { popup({ mood, text: [vi, en], ms: 3500 }); speak(vi, en); },
    currentHat,
  };
})();
