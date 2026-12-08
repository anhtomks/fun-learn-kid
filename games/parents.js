/* 💛 Góc bố mẹ — Parents' corner (opened from the profiles screen, behind the parent gate)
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
  `);

  const sec = addScreen("parents", `<div class="pa-body" id="paBody"></div>`);

  /** Build the page in the current language. */
  function render() {
    const body = $("paBody");
    body.innerHTML = `
      <div class="pa-card pa-promise"><h2></h2><ul></ul></div>
      <div class="pa-card pa-support">
        <h2></h2><p></p>
        <a class="pa-coffee" target="_blank" rel="noopener noreferrer">☕ Buy me a coffee</a>
        <div class="pa-qrs"></div>
        <div class="pa-qr-note hide"></div>
      </div>
      <div class="pa-card pa-credits"><h2></h2><p></p><ul></ul><p style="font-size:14px;color:var(--muted)"></p></div>`;
    body.scrollTop = 0;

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

  GAMES.parents = { title: ["Góc bố mẹ", "Parents' corner"], start: render };
})();
