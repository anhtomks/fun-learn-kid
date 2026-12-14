/* 📱↔️ Phones turned sideways (landscape, height under 500px).
   The screen is only ~360–390px tall, so: a slimmer header, smaller prompts/tabs, and
   side-by-side layouts instead of stacked ones. Tablets in landscape are taller and keep
   the normal layout. Loaded last so these rules win over each game's own styles. */
addStyle(`
@media (orientation: landscape) and (max-height: 500px) {
  /* ---------- Shared ---------- */
  header { height: 56px; padding: 6px 12px; gap: 8px; }
  main { height: calc(100% - 56px); }
  header .round, #fsBtn { width: 44px; height: 44px; font-size: 22px; }
  .title { font-size: 20px; }
  .title small { font-size: 12px; }
  .stars { padding: 4px 12px; font-size: 18px; }
  .profile-chip { height: 44px; font-size: 17px; }
  .profile-chip #chipAvatar { font-size: 24px; }
  .screen { padding: 4px 12px 8px; }
  .prompt { font-size: 21px; min-height: 0; padding: 2px 0; }
  .prompt .en { font-size: 14px; }
  .prompt-row { gap: 10px; }
  .speak-btn { width: 50px; height: 50px; font-size: 26px; }
  .tabs { gap: 6px; padding-bottom: 2px; }
  .tab { padding: 4px 12px; font-size: 15px; border-radius: 16px; }
  .tab .ico { font-size: 20px; }
  .st-toast { top: 62px; }

  /* ---------- Home: all 17 games on screen, 9 per row ---------- */
  .menu { gap: 10px; align-content: center; }
  .tile { flex-basis: calc((100% - 80px) / 9); min-height: 0; height: calc((100% - 20px) / 2); max-height: 150px;
    padding: 6px; border-radius: 20px; box-shadow: 0 6px 0 rgba(59,47,74,.18); }
  .tile .ico { font-size: min(44px, 11vh); }
  .tile .vi { font-size: 15px; margin-top: 2px; line-height: 1.15; text-align: center; }
  .tile .en { font-size: 11px; }

  /* ---------- Children / popups ---------- */
  .profile-list { gap: 14px; padding: 6px; }
  .profile-card { width: 170px; min-height: 0; padding: 10px; gap: 2px; }
  .profile-card .av { font-size: 48px; }
  .profile-card .nm { font-size: 22px; }
  .profile-card .st { font-size: 12px; }
  .modal { place-items: start center; overflow-y: auto; padding: 8px; }
  .modal-card { padding: 12px 16px; gap: 8px; margin: auto 0; }
  .form-title.prompt { font-size: 20px; }
  #nameInput { font-size: 22px; padding: 4px 12px; }
  .avatar-pick { grid-template-columns: repeat(10, 1fr); gap: 6px; }
  .avatar-pick button { font-size: 26px; border-radius: 12px; }
  .btn-main, .btn-ghost { font-size: 18px; padding: 8px 20px; }
  .gate-answers button { font-size: 26px; padding: 8px 0; }
  .lock-card .ico { width: 70px; height: 70px; }
  .lock-card .ttl { font-size: 24px; }
  .lock-card .cd { font-size: 34px; }

  /* ---------- Counting: things on the left, answers in a column on the right ---------- */
  #count.active { display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto 1fr; column-gap: 14px; }
  #count .prompt-row { grid-column: 1; grid-row: 1; }
  #count .count-area { grid-column: 1; grid-row: 2; min-height: 0; align-content: center; }
  #count .choices { grid-column: 2; grid-row: 1 / span 2; flex-direction: column; justify-content: center; gap: 10px; padding: 0; }
  #count .choice { width: 76px; height: 76px; font-size: 44px; border-radius: 22px; }
  .thing { font-size: min(52px, 12vh); }

  /* ---------- Colors: four choices in one row ---------- */
  .balloons { grid-template-columns: repeat(4, 1fr); max-width: 820px; gap: 14px; align-content: center; }
  .balloon { width: min(17vw, 120px); }
  .color-obj, .shape-btn { width: min(19vw, 150px); max-height: 52vh; font-size: min(70px, 16vh); }

  /* ---------- Palettes (drawing, coloring, tracing): two columns so every color fits ---------- */
  #palette { display: grid; grid-template-columns: repeat(2, 44px); gap: 6px; align-content: start; overflow-y: auto; }
  #cbPalette { grid-template-columns: repeat(3, 44px); gap: 6px; }
  .palette .swatch, .trace-colors .swatch { width: 44px; height: 44px; border-width: 3px; }
  .palette .round { width: 44px; height: 44px; font-size: 20px; }
  .trace-colors { display: grid; grid-template-columns: repeat(2, 44px); gap: 6px; align-content: start; }
  .trace-bar .round { width: 44px; height: 44px; font-size: 20px; }
  .trace-progress { height: 16px; }

  /* ---------- Letters & numbers popup: big letter on the left, word/objects on the right ---------- */
  .spot-card { display: grid; grid-template-columns: auto 1fr; grid-template-areas: "main word" "main objs" "main nav";
    align-items: center; justify-items: center; gap: 4px 20px; width: min(780px, 100%); padding: 12px 18px; }
  .spot-main { grid-area: main; gap: 12px; }
  .spot-letter { font-size: min(18vw, 32vh); }
  .spot-pic { font-size: min(14vw, 26vh); }
  .spot-word { grid-area: word; font-size: min(36px, 9vh); }
  .spot-word small { font-size: 16px; }
  .spot-objs { grid-area: objs; font-size: min(40px, 8vh); }
  .spot-nav { grid-area: nav; margin-top: 0; }
  .spot-nav .round { width: 52px; height: 52px; font-size: 24px; }
  .spot-close { width: 42px; height: 42px; top: 8px; right: 8px; }

  /* ---------- Sorting: shorter baskets and smaller things ---------- */
  .so-area { gap: 8px; }
  .so-basket { min-height: 110px; padding: 4px; border-radius: 22px; }
  .so-basket .lab { font-size: 17px; }
  .so-tray { min-height: 0; padding: 8px; gap: 10px; }
  .so-item.emo { width: 62px; height: 62px; font-size: 40px; border-radius: 16px; }
  .so-item svg { width: 54px; height: 54px; }

  /* ---------- Stories: picture on the left, text and buttons on the right ---------- */
  .st-reader { display: grid; grid-template-columns: auto 1fr; grid-template-rows: 1fr auto; gap: 6px 16px; align-items: center; }
  .st-scene { grid-row: 1 / span 2; height: 100%; width: auto; max-width: 58vw; max-height: none; aspect-ratio: 16 / 9; }
  .st-text { font-size: 16px; align-self: center; }
  .st-nav { gap: 6px; justify-content: center; }
  .st-nav .round { width: 44px; height: 44px; font-size: 20px; }
  .st-dots i { width: 8px; height: 8px; }
  .st-book { width: 200px; min-height: 0; padding: 12px; }
  .st-book .cv { font-size: 64px; }

  /* ---------- Habits ---------- */
  .rt-hero { font-size: min(24vh, 140px); }
  .rt-item { font-size: min(14vh, 90px); padding: 8px; }
  .rt-cal td.c button { height: 34px; font-size: 18px; }
  .rt-cal-head { font-size: 16px; }
  .rt-cal-head .round { width: 40px; height: 40px; }

  /* ---------- Music: instruments fill the space under the tabs ---------- */
  #muPrompt { display: none; }
  .mu-body { justify-content: flex-start; gap: 8px; }
  .mu-songs button { padding: 4px 12px; font-size: 15px; }
  .mu-keys, .mu-xylo { flex: 1; height: auto; min-height: 0; }
  .mu-key { padding-bottom: 20px; font-size: 18px; }
  .mu-drums { grid-template-columns: repeat(6, 1fr); gap: 10px; max-width: none; flex: 1; align-content: center; }
  .mu-pad { aspect-ratio: auto; height: min(56vh, 170px); font-size: 36px; border-radius: 40%; }
  .mu-pad span { font-size: 13px; }

  /* ---------- Compare ---------- */
  .cp-grid { font-size: min(5vw, 9vh); }
  .cp-count { font-size: 30px; }

  /* ---------- Puzzles ---------- */
  .pz-area { gap: 12px; padding: 4px; }
}
`);
