/* 💛 Góc bố mẹ — Parents' corner (opened from the profiles screen, behind the parent gate)
   - Support: Buy Me a Coffee (a plain link: no widget/script, nothing tracked) and
     QR codes in assets/ (bank VietQR + MoMo); each QR is hidden if its image is missing
   - Promise: free, no ads, no data collected
   - Credits for the sounds (required by their licenses) */
(() => {
  const COFFEE_URL = "https://buymeacoffee.com/anhtomks";
  const QR_CODES = [
    { img: "assets/vietqr.png", label: "🏦 Ngân hàng ACB", alt: "Mã VietQR ngân hàng ACB để ủng hộ" },
    { img: "assets/momo-qr.jpg", label: "💗 Ví MoMo", alt: "Mã QR ví MoMo để ủng hộ" },
  ];
  const CREDITS = [
    { what: "Chó, mèo, bò, cừu, gà con, ngựa, dê", src: "Baby animals sounds pack — OpenGameArt.org", license: "CC0",
      url: "https://opengameart.org/content/baby-animals-sounds-pack" },
    { what: "Vịt, lợn", src: "Farm animals — Secretlondon (OpenGameArt.org / Wikimedia Commons)", license: "CC-BY-SA 3.0",
      url: "https://opengameart.org/content/farm-animals" },
    { what: "Ếch", src: "Frogs croaking in a pipe in Thailand — Amada44 (Wikimedia Commons)", license: "CC-BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Frogs_croaking_in_a_pipe_in_Thailand.flac" },
  ];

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

  const sec = addScreen("parents", `
    <div class="pa-body">
      <div class="pa-card pa-promise">
        <h2>🤝 Cam kết của Bé Vui Học</h2>
        <ul>
          <li>✅ Miễn phí, không quảng cáo.</li>
          <li>✅ Không thu thập dữ liệu của bé: tên, tiến độ và giọng thu âm chỉ lưu trên máy này.</li>
          <li>✅ Không có đường link ra ngoài trong khu vực của bé.</li>
        </ul>
      </div>
      <div class="pa-card">
        <h2>💛 Ủng hộ để app tiếp tục phát triển</h2>
        <p>Nếu Bé Vui Học có ích cho gia đình, bố mẹ có thể mời nhóm làm app một ly cà phê. Mọi ủng hộ đều là tự nguyện.</p>
        <a class="pa-coffee" id="paCoffee" target="_blank" rel="noopener noreferrer">☕ Buy me a coffee</a>
        <div class="pa-qrs" id="paQrs"></div>
        <div class="pa-qr-note hide" id="paQrNote">Quét bằng app ngân hàng hoặc ví điện tử (MoMo, ZaloPay…)</div>
      </div>
      <div class="pa-card">
        <h2>🎵 Ghi công âm thanh</h2>
        <p>Tiếng xe cộ, nhạc cụ và hiệu ứng được tạo bằng code. Tiếng con vật dùng các bản ghi sau:</p>
        <ul id="paCredits"></ul>
        <p style="font-size:14px;color:var(--muted)">Các bản ghi đã được cắt ngắn, ghép và chỉnh âm lượng cho phù hợp với app.</p>
      </div>
    </div>`);

  sec.querySelector("#paCoffee").href = COFFEE_URL;
  const list = sec.querySelector("#paCredits");
  CREDITS.forEach(c => {
    const li = document.createElement("li");
    li.append(`${c.what}: `);
    const a = document.createElement("a");
    a.href = c.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = c.src;
    li.append(a, ` (${c.license})`);
    list.appendChild(li);
  });

  // Each QR code appears only once its image has loaded (a missing file just stays hidden)
  QR_CODES.forEach(q => {
    const box = document.createElement("div");
    box.className = "pa-qr hide";
    const title = document.createElement("b");
    title.textContent = q.label;
    const img = document.createElement("img");
    img.alt = q.alt;
    img.onload = () => { box.classList.remove("hide"); sec.querySelector("#paQrNote").classList.remove("hide"); };
    img.src = q.img;
    box.append(title, img);
    sec.querySelector("#paQrs").appendChild(box);
  });

  // Button next to 🎙️ and ⚙️ on the profiles screen; opens behind the parent gate
  const btn = document.createElement("button");
  btn.className = "round";
  btn.textContent = "💛";
  btn.setAttribute("aria-label", "Góc bố mẹ");
  btn.addEventListener("click", () => { sfx.tap(); parentGate(() => go("parents")); });
  $("voicesBtn").before(btn);

  GAMES.parents = { title: ["Góc bố mẹ", "Parents' corner"], start: () => { $("paCredits").scrollTop = 0; } };
})();
