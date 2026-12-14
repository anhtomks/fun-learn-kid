/* 🧩 Ghép hình — Puzzles
   - Ghép bóng (shadows): drag each picture onto its matching shadow. 3 → 6 shadows.
   - Xếp hình (jigsaw): rebuild a picture cut into 2×2 → 2×3 → 3×3 pieces.
   Each child has their own level per mode, going up after every finished puzzle. */
(() => {
  const MODES = [
    { id: "shadow", e: "🌑", vi: "Ghép bóng", en: "Shadows" },
    { id: "jigsaw", e: "🧩", vi: "Xếp hình", en: "Jigsaw" },
  ];
  // Big, simple pictures that still read well when cut into pieces
  const PICS = [
    ["🦁", "Sư tử", "Lion"], ["🐘", "Con voi", "Elephant"], ["🐼", "Gấu trúc", "Panda"], ["🦊", "Con cáo", "Fox"],
    ["🐸", "Con ếch", "Frog"], ["🐙", "Bạch tuộc", "Octopus"], ["🦋", "Con bướm", "Butterfly"], ["🚒", "Xe cứu hỏa", "Fire truck"],
    ["🚀", "Tên lửa", "Rocket"], ["🏠", "Ngôi nhà", "House"], ["🌈", "Cầu vồng", "Rainbow"], ["🍉", "Dưa hấu", "Watermelon"],
    ["🎂", "Bánh sinh nhật", "Birthday cake"], ["🐢", "Con rùa", "Turtle"], ["🦄", "Kỳ lân", "Unicorn"], ["🐳", "Cá voi", "Whale"],
  ].map(([e, vi, en]) => ({ e, vi, en }));
  const PIC_BG = ["#ffe3a3", "#c9ecff", "#ffd1dc", "#d4f5c9", "#e6d9ff", "#ffe0c2"];
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  let modeTab = MODES[0];
  let lastPic = null;
  let guestLevels = { shadow: 1, jigsaw: 1 };

  /** Levels live in the child's progress (or in memory if nobody is selected). */
  function levels() {
    if (!profile) return guestLevels;
    profile.stats.puzzleLevels = profile.stats.puzzleLevels || { shadow: 1, jigsaw: 1 };
    return profile.stats.puzzleLevels;
  }

  /** Things with a picture and a name, for the shadow game. */
  function shadowPool() {
    const seen = new Set();
    return [...ANIMALS, ...VEHICLES, ...COLOR_OBJECTS]
      .filter(x => !seen.has(x.e) && seen.add(x.e))
      .map(x => ({ e: x.e, vi: capFirst(x.vi), en: capFirst(x.en) }));
  }

  addStyle(`
    .pz-area { flex: 1; min-height: 0; display: flex; gap: 18px; align-items: center; justify-content: center;
      flex-wrap: wrap; overflow: auto; padding: 6px; }
    .pz-area.col { flex-direction: column; flex-wrap: nowrap; justify-content: space-evenly; }
    .pz-row { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
    .pz-slot, .pz-piece {
      width: var(--s); height: var(--s); border-radius: 24px; display: grid; place-items: center;
      font-size: calc(var(--s) * 0.62); line-height: 1;
    }
    .pz-slot { background: #fff; border: 4px dashed #d9ccb4; }
    .pz-slot .sil { filter: brightness(0); opacity: .2; pointer-events: none; }
    .pz-slot.filled { border-style: solid; border-color: #7bd88f; }
    .pz-piece { background: #fff; box-shadow: var(--shadow); cursor: grab; }
    .pz-slot .pz-piece { box-shadow: none; background: transparent; width: 100%; height: 100%; }
    .pz-tray { background: #f6ecd8; border-radius: 24px; padding: 12px; min-height: calc(var(--s) + 24px); }
    .pz-board { position: relative; display: grid; background: #fff; border-radius: 18px; box-shadow: var(--shadow); overflow: hidden; flex-shrink: 0; }
    .pz-board .ghost { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .18; pointer-events: none; }
    .pz-cell { position: relative; outline: 2px dashed rgba(59,47,74,.22); outline-offset: -1px; }
    .pz-cell canvas { display: block; width: 100%; height: 100%; }
    /* flex: none overrides the Drawing game's global canvas rule (flex: 1) */
    .pz-tile { display: block; flex: none; border-radius: 8px; box-shadow: 0 4px 0 rgba(59,47,74,.2); cursor: grab; background: #fff; }
    .pz-jtray { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-content: center;
      background: #f6ecd8; border-radius: 24px; box-sizing: border-box; }
  `);

  addScreen("puzzle", `
    <div class="game-head"><div class="tabs" id="pzTabs"></div><span class="level-chip" id="pzLevel"></span></div>
    <div class="prompt" id="pzPrompt"></div>
    <div class="pz-area" id="pzArea"></div>`);

  function start() {
    renderTabs($("pzTabs"), MODES, modeTab, t => { modeTab = t; start(); });
    newRound();
  }

  function newRound() {
    const L = levels()[modeTab.id];
    $("pzLevel").textContent = `${mode === "en" ? "Level" : "Cấp"} ${L}`;
    if (modeTab.id === "shadow") shadowRound(L); else jigsawRound(L);
  }

  function finish(vi, en) {
    addWin("puzzle");
    updateProgress(() => { levels()[modeTab.id]++; });
    nextRoundAfterPraise("puzzle", newRound, vi, en);
  }

  /* ---------- Shadows ---------- */
  function shadowRound(L) {
    const n = Math.min(2 + L, 6);
    const picks = shuffle(shadowPool()).slice(0, n);
    label($("pzPrompt"), "Kéo hình vào đúng cái bóng nhé!", "Drag each picture onto its shadow!");
    speak("Kéo hình vào đúng cái bóng nhé!", "Drag each picture onto its shadow!");

    const area = $("pzArea");
    area.innerHTML = "";
    // Two layouts: shadows above the tray (tall screens), or side by side (phones turned sideways).
    // Pick whichever gives the bigger pictures.
    const W = area.clientWidth, H = area.clientHeight, gap = 12;
    const stacked = Math.min(130, Math.floor((W - 40) / Math.min(n, 6)) - 14, Math.floor((H - 60) / 2) - gap);
    const perRow = n > 3 ? Math.ceil(n / 2) : n;                  // side by side: up to 2 rows on each side
    const rows = Math.ceil(n / perRow);
    const sideBySide = Math.min(130, Math.floor((W / 2 - 50) / perRow) - gap, Math.floor((H - 40) / rows) - gap - 8);
    const side = sideBySide > stacked;
    const size = Math.max(56, side ? sideBySide : stacked);
    area.className = side ? "pz-area" : "pz-area col";
    area.style.setProperty("--s", size + "px");
    const shadows = document.createElement("div");
    shadows.className = "pz-row";
    const tray = document.createElement("div");
    tray.className = "pz-row pz-tray";
    if (side) {
      // keep each side to its own columns so the two halves sit next to each other
      const width = perRow * (size + gap) + 24 + "px";
      shadows.style.maxWidth = tray.style.maxWidth = width;
    }
    area.append(shadows, tray);

    const slots = picks.map((p, i) => {
      const s = document.createElement("div");
      s.className = "pz-slot";
      s.dataset.i = i;
      s.innerHTML = `<span class="sil"></span>`;
      s.querySelector(".sil").textContent = p.e;
      shadows.appendChild(s);
      return s;
    });

    let placed = 0;
    shuffle(picks.map((p, i) => ({ p, i }))).forEach(({ p, i }) => {
      const piece = document.createElement("div");
      piece.className = "pz-piece";
      piece.textContent = p.e;
      piece.dataset.i = i;
      piece.setAttribute("aria-label", p.en);
      makeDraggable(piece, {
        onDrop: (el, x, y) => {
          const z = zoneAt(slots.filter(s => !s.classList.contains("filled")), x, y, 12);
          if (!z) return false;
          if (z.dataset.i !== el.dataset.i) { sfx.oops(); animate(z, "shake"); return false; }
          el.dataset.locked = "1";
          el.style.transform = "";
          z.innerHTML = "";
          z.classList.add("filled");
          z.appendChild(el);
          animate(z, "bounce");
          sfx.pop();
          if (++placed === n) finish(`${p.vi}.`, `${p.en}.`);
          else speak(p.vi, p.en);
          return true;
        },
      });
      tray.appendChild(piece);
    });
  }

  /* ---------- Jigsaw ---------- */
  function jigsawRound(L) {
    const [rows, cols] = L === 1 ? [2, 2] : L === 2 ? [2, 3] : [3, 3];
    const pic = pickFresh(PICS, lastPic);
    lastPic = pic;
    label($("pzPrompt"), "Ghép các mảnh thành bức tranh nhé!", "Put the pieces together!");
    speak("Ghép các mảnh thành bức tranh nhé!", "Put the pieces together!");

    const area = $("pzArea");
    area.className = "pz-area";
    area.innerHTML = "";
    const wide = area.clientWidth > area.clientHeight;
    const size = Math.floor(Math.max(180, Math.min(wide ? area.clientWidth * 0.5 : area.clientWidth - 24,
      wide ? area.clientHeight - 16 : area.clientHeight * 0.55, 440)));

    // Draw the whole picture once, then cut it into tiles
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const src = document.createElement("canvas");
    src.width = src.height = Math.round(size * dpr);
    const sctx = src.getContext("2d");
    sctx.fillStyle = PIC_BG[rand(PIC_BG.length)];
    sctx.fillRect(0, 0, src.width, src.height);
    sctx.font = `${Math.round(src.width * 0.74)}px ${EMOJI_FONT}`;
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillText(pic.e, src.width / 2, src.height * 0.54);

    const board = document.createElement("div");
    board.className = "pz-board";
    board.style.width = board.style.height = size + "px";
    board.style.gridTemplate = `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
    const ghost = document.createElement("img");
    ghost.className = "ghost";
    ghost.alt = "";
    ghost.src = src.toDataURL();
    board.appendChild(ghost);
    const cells = [];
    for (let k = 0; k < rows * cols; k++) {
      const c = document.createElement("div");
      c.className = "pz-cell";
      c.dataset.i = k;
      board.appendChild(c);
      cells.push(c);
    }

    const tray = document.createElement("div");
    tray.className = "pz-jtray";
    const tw = size / cols, th = size / rows;
    // Pieces in the tray are shrunk so they all fit next to (or under) the board
    const n = rows * cols, gap = 10;
    const trayW = wide ? Math.min(460, area.clientWidth - size - 48) : area.clientWidth - 24;
    const trayH = wide ? area.clientHeight - 16 : area.clientHeight - size - 40;
    let shrink = 0, bestCols = 1;
    for (let c = 1; c <= n; c++) {
      const r = Math.ceil(n / c);
      const kc = Math.min((trayW - gap * (c + 1)) / (c * tw), (trayH - gap * (r + 1)) / (r * th));
      if (kc > shrink) { shrink = kc; bestCols = c; }
    }
    shrink = Math.max(0.3, Math.min(shrink, 0.9));
    tray.style.width = (bestCols * tw * shrink + (bestCols + 1) * gap) + "px";
    tray.style.padding = gap + "px";
    let placed = 0;
    shuffle([...Array(rows * cols).keys()]).forEach(k => {
      const r = Math.floor(k / cols), c = k % cols;
      const tile = document.createElement("canvas");
      tile.className = "pz-tile";
      tile.width = Math.round(src.width / cols);
      tile.height = Math.round(src.height / rows);
      tile.getContext("2d").drawImage(src, c * src.width / cols, r * src.height / rows, src.width / cols, src.height / rows,
        0, 0, tile.width, tile.height);
      tile.style.width = (tw * shrink) + "px";
      tile.style.height = (th * shrink) + "px";
      tile.dataset.i = k;
      makeDraggable(tile, {
        onDrop: (el, x, y) => {
          const z = zoneAt(cells.filter(cell => !cell.firstChild), x, y, 0);
          if (!z) return false;
          if (z.dataset.i !== el.dataset.i) { sfx.oops(); return false; }
          el.dataset.locked = "1";
          el.style.transform = "";
          el.style.width = el.style.height = "";
          el.style.boxShadow = "none";
          el.style.borderRadius = "0";
          z.appendChild(el);
          sfx.pop();
          if (++placed === rows * cols) {
            ghost.style.opacity = "1";
            finish(`${pic.vi}.`, `${pic.en}.`);
          }
          return true;
        },
      });
      tray.appendChild(tile);
    });
    area.append(board, tray);
  }

  GAMES.puzzle = { title: ["Ghép hình", "Puzzles"], start, ownIntro: true };
})();
