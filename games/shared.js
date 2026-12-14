/* Shared helpers for the games in this folder.
   These files are plain scripts loaded after index.html's main script, so they
   can use its helpers directly: $, speak, say, praise, sfx, label, animate,
   shuffle, rand, pickFresh, capFirst, mode, profile, updateProgress, addWin, GAMES. */

/** Add a block of CSS to the page. */
function addStyle(css) {
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
}

/** Add a screen (<section class="screen" id=…>) inside <main>. */
function addScreen(id, html) {
  const sec = document.createElement("section");
  sec.className = "screen";
  sec.id = id;
  sec.innerHTML = html;
  document.querySelector("main").appendChild(sec);
  return sec;
}

/** Build tab buttons (same look as the other games). tabs: [{e, vi, en}] */
function renderTabs(box, tabs, active, onPick) {
  box.innerHTML = "";
  tabs.forEach(t => {
    const b = document.createElement("button");
    b.className = "tab" + (t === active ? " on" : "");
    b.innerHTML = `<span class="ico"></span><span class="txt"></span>`;
    b.querySelector(".ico").textContent = t.e;
    b.querySelector(".txt").textContent = mode === "en" ? t.en : t.vi;
    // Switching tabs cancels a "next question" that the previous tab scheduled after its praise
    b.addEventListener("click", () => { sfx.tap(); roundToken++; onPick(t); });
    box.appendChild(b);
  });
}

/**
 * Make an element draggable with finger or mouse.
 * onDrop(el, x, y) returns true if the drop was accepted; otherwise the element
 * slides back to where it started.
 */
function makeDraggable(el, { onDrop, onStart } = {}) {
  el.style.touchAction = "none";
  el.addEventListener("pointerdown", e => {
    if (el.dataset.locked) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY;
    el.classList.add("dragging");
    if (onStart) onStart(el);
    const move = ev => { el.style.transform = `translate(${ev.clientX - sx}px, ${ev.clientY - sy}px) scale(1.12)`; };
    const up = ev => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.classList.remove("dragging");
      const ok = ev.type === "pointerup" && onDrop && onDrop(el, ev.clientX, ev.clientY);
      if (!ok) {
        el.style.transition = "transform .25s";
        el.style.transform = "";
        setTimeout(() => { el.style.transition = ""; }, 260);
      }
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  });
}

/** The first element in `zones` whose box contains (x, y), with some slack for small fingers. */
function zoneAt(zones, x, y, slack = 24) {
  return zones.find(z => {
    const r = z.getBoundingClientRect();
    return x >= r.left - slack && x <= r.right + slack && y >= r.top - slack && y <= r.bottom + slack;
  }) || null;
}

addStyle(`
  .dragging { position: relative; z-index: 60; cursor: grabbing; }
  .game-head { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
  .level-chip {
    background: var(--card); box-shadow: var(--shadow); border-radius: 20px;
    padding: 6px 14px; font-size: 18px; font-weight: 800;
  }
`);
