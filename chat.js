/* Siddiqui Covers – simple chat assistant (rule-based, no AI, no API key) */
(function () {
  var WA = "923265961441";
  var CARS = [
    ["corolla", "Toyota Corolla", "toyota-corolla-top-cover"], ["civic", "Honda Civic", "honda-civic-top-cover"],
    ["city", "Honda City", "honda-city-top-cover"], ["yaris", "Toyota Yaris", "toyota-yaris-top-cover"],
    ["alto", "Suzuki Alto", "suzuki-alto-top-cover"], ["mehran", "Suzuki Mehran", "suzuki-mehran-top-cover"],
    ["cultus", "Suzuki Cultus", "suzuki-cultus-top-cover"], ["wagon", "Suzuki Wagon R", "suzuki-wagon-r-top-cover"],
    ["swift", "Suzuki Swift", "suzuki-swift-top-cover"], ["vitz", "Toyota Vitz", "toyota-vitz-top-cover"],
    ["sportage", "Kia Sportage", "kia-sportage-top-cover"], ["tucson", "Hyundai Tucson", "hyundai-tucson-top-cover"],
    ["fortuner", "Toyota Fortuner", "toyota-fortuner-top-cover"], ["h6", "Haval H6", "haval-h6-top-cover"],
    ["haval", "Haval H6", "haval-h6-top-cover"]
  ];
  function wa(msg) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg); }
  function waBtn(label, msg) { return '<a class="scw-wa" href="' + wa(msg) + '" target="_blank" rel="noopener">' + label + '</a>'; }

  var A = {
    hello: "Assalam o Alaikum! 👋 Main Siddiqui Covers ka assistant hun. Car top cover ke baare mein kuch bhi poochein, ya neeche se sawal chunein.",
    material: "Hamare paas 3 tarah ke covers hain, aur <b>teeno waterproof aur dustproof</b> hain:<br>🪂 <b>Parachute</b>: halka, fold karna aasaan<br>💧 <b>PVC Cotton</b>: bahar PVC, andar naram cotton<br>✨ <b>Microfiber</b>: premium, paint par naram",
    price: "Price aap ki <b>gaari ke model</b> aur <b>material</b> par depend karti hai. Apni gaari ka naam aur saal WhatsApp par bhejein, hum foran exact price bata denge.",
    payment: "💵 <b>Karachi ke andar:</b> Cash on Delivery, cover milne par payment.<br>📲 <b>Karachi se bahar:</b> poori payment advance, JazzCash, Easypaisa ya bank transfer se. Details WhatsApp par di jati hain.",
    delivery: "🚚 Hum <b>poore Pakistan</b> mein deliver karte hain. Karachi mein Cash on Delivery hai. Aap ke shehar mein kitne din lagenge, yeh WhatsApp par confirm kar lein.",
    water: "Ji haan ✅ teeno covers <b>poori tarah waterproof aur dustproof</b> hain. Andar na paani jata hai, na mitti. Dhoop aur UV se bhi bachate hain.",
    size: "Har gaari ke liye size alag hota hai. Apni gaari ka <b>naam aur model saal</b> likhein (jaise \"Corolla 2018\"), hum sahi size bhejenge.",
    order: "Order karna bohat aasaan hai: WhatsApp par apni gaari ka model aur material bhej dein. ⬇️",
    thanks: "Shukriya! 😊 Koi aur sawal ho to zaroor poochein.",
    unknown: "Maaf kijiye, yeh sawal mujhe theek se samajh nahi aaya. Hamari team WhatsApp par aap ko foran jawab degi. ⬇️"
  };
  var QUICK = [["Materials", "material"], ["Price", "price"], ["Payment", "payment"], ["Delivery", "delivery"], ["Waterproof?", "water"], ["Order", "order"]];

  function match(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < CARS.length; i++) {
      if (s.indexOf(CARS[i][0]) > -1) {
        var c = CARS[i];
        return { html: "Ji haan, <b>" + c[1] + "</b> ke liye top cover mojood hai, Parachute, PVC Cotton aur Microfiber teeno mein. 🚗<br><a class=\"scw-link\" href=\"/" + c[2] + "\">" + c[1] + " cover dekhein →</a>",
                 wa: ["Price poochein WhatsApp par", "Assalam o Alaikum, mujhe " + c[1] + " ka top cover chahiye. Model saal: "] };
      }
    }
    var R = [
      [/salam|slam|aoa|hello|\bhi\b|hey|assalam/, "hello"],
      [/shukri|thank|thx|jazak/, "thanks"],
      [/price|qeemat|keemat|kimat|rate|kitn[ea]? ?(ka|ki|ke)|cost|paise|rs\b|rupe/, "price"],
      [/water|pani|paani|barish|baarish|rain|dust|mitti|matti|dhool/, "water"],
      [/pay|cod|cash|jazz|easy ?paisa|bank|advance/, "payment"],
      [/deliver|shipping|courier|kitne din|kab tak|lahore|islamabad|pindi|multan|faisalabad|peshawar|quetta|hyderabad|karachi/, "delivery"],
      [/material|parachute|pvc|cotton|micro|fiber|fibre|kapra|quality|type/, "material"],
      [/size|fit|model|kaunsa|konsa|gaari|gari|car\b/, "size"],
      [/order|buy|khareed|lena|chahiye|chaiye/, "order"]
    ];
    for (var j = 0; j < R.length; j++) if (R[j][0].test(s)) return { key: R[j][1] };
    return { key: "unknown", q: q };
  }

  var css = "\
#scw-btn{position:fixed;right:18px;bottom:80px;z-index:9999;width:60px;height:60px;border-radius:50%;border:0;cursor:pointer;background:#f59e0b;color:#0f172a;box-shadow:0 8px 24px rgba(0,0,0,.35);display:grid;place-items:center;transition:transform .15s}\
#scw-btn:hover{transform:scale(1.06)}#scw-btn svg{width:36px;height:36px}\
#scw-dot{position:absolute;top:4px;right:4px;width:14px;height:14px;border-radius:50%;background:#ef4444;border:2px solid #0f172a}\
.float-wa{bottom:152px !important}\
#scw-box{position:fixed;right:18px;bottom:152px;z-index:10000;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 180px));background:#0f172a;border:1px solid #24314f;border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.5);display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#e5e7eb}\
#scw-box.open{display:flex}\
#scw-head{background:#16223d;padding:14px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #24314f}\
#scw-head .av{width:40px;height:40px;border-radius:12px;background:#f59e0b;color:#0f172a;display:grid;place-items:center}#scw-head .av svg{width:28px;height:28px}\
#scw-head b{display:block;font-size:15px}#scw-head small{color:#22c55e;font-size:12px}\
#scw-x{margin-left:auto;background:none;border:0;color:#9ca3af;font-size:26px;cursor:pointer;line-height:1}\
#scw-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}\
.scw-m{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.5}\
.scw-bot{background:#16223d;border:1px solid #24314f;align-self:flex-start;border-bottom-left-radius:4px}\
.scw-me{background:#f59e0b;color:#0f172a;align-self:flex-end;border-bottom-right-radius:4px;font-weight:600}\
.scw-wa{display:inline-block;margin-top:8px;background:#22c55e;color:#05210f;font-weight:700;padding:8px 14px;border-radius:10px;text-decoration:none;font-size:14px}\
.scw-link{color:#f59e0b;font-weight:700;text-decoration:none}\
#scw-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}\
#scw-quick button{background:transparent;border:1px solid #f59e0b;color:#f59e0b;border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}\
#scw-quick button:hover{background:#f59e0b;color:#0f172a}\
#scw-form{display:flex;gap:8px;padding:10px;border-top:1px solid #24314f;background:#111c33}\
#scw-in{flex:1;background:#0f172a;border:1px solid #24314f;color:#e5e7eb;border-radius:10px;padding:10px 12px;font-size:15px;outline:none}\
#scw-in:focus{border-color:#f59e0b}\
#scw-send{background:#f59e0b;border:0;border-radius:10px;width:44px;cursor:pointer;color:#0f172a;font-size:18px;font-weight:900}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.id = "scw-btn"; btn.setAttribute("aria-label", "Chat with our assistant"); btn.title = "Chat with our assistant";
  btn.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="6" x2="32" y2="15" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4.5" fill="currentColor"/><rect x="9" y="15" width="46" height="38" rx="13" fill="currentColor"/><rect x="3" y="28" width="6" height="13" rx="3" fill="currentColor"/><rect x="55" y="28" width="6" height="13" rx="3" fill="currentColor"/><circle cx="23" cy="32" r="6" fill="#f59e0b"/><circle cx="41" cy="32" r="6" fill="#f59e0b"/><circle cx="24.5" cy="30.5" r="2" fill="#fff"/><circle cx="42.5" cy="30.5" r="2" fill="#fff"/><path d="M23 43 Q32 49 41 43" stroke="#f59e0b" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg><span id="scw-dot"></span>';
  var box = document.createElement("div");
  box.id = "scw-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Siddiqui Covers chat");
  box.innerHTML = '<div id="scw-head"><div class="av"><svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="6" x2="32" y2="15" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="6" r="4.5" fill="currentColor"/><rect x="9" y="15" width="46" height="38" rx="13" fill="currentColor"/><rect x="3" y="28" width="6" height="13" rx="3" fill="currentColor"/><rect x="55" y="28" width="6" height="13" rx="3" fill="currentColor"/><circle cx="23" cy="32" r="6" fill="#16223d"/><circle cx="41" cy="32" r="6" fill="#16223d"/><circle cx="24.5" cy="30.5" r="2" fill="#f59e0b"/><circle cx="42.5" cy="30.5" r="2" fill="#f59e0b"/><path d="M23 43 Q32 49 41 43" stroke="#16223d" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg></div><div><b>Siddiqui Covers Assistant</b><small>● Online · replies instantly</small></div><button id="scw-x" aria-label="Close chat">×</button></div>' +
    '<div id="scw-log" aria-live="polite"></div><div id="scw-quick"></div>' +
    '<form id="scw-form"><input id="scw-in" placeholder="Apna sawal likhein..." autocomplete="off" aria-label="Type your question"><button id="scw-send" aria-label="Send">➤</button></form>';
  document.body.appendChild(btn); document.body.appendChild(box);

  var log = box.querySelector("#scw-log"), quick = box.querySelector("#scw-quick"), inp = box.querySelector("#scw-in");
  function add(html, who) {
    var d = document.createElement("div"); d.className = "scw-m " + (who === "me" ? "scw-me" : "scw-bot");
    if (who === "me") d.textContent = html; else d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function reply(r) {
    setTimeout(function () {
      if (r.html) { add(r.html + "<br>" + waBtn("💬 " + r.wa[0], r.wa[1])); return; }
      var k = r.key, h = A[k];
      if (k === "price" || k === "order" || k === "size" || k === "delivery") h += "<br>" + waBtn("💬 WhatsApp par order / price", "Assalam o Alaikum, mujhe car top cover chahiye. Gaari ka model aur saal: ");
      if (k === "payment") h += "<br>" + waBtn("💬 WhatsApp par payment details", "Assalam o Alaikum, mujhe payment ki details chahiye.");
      if (k === "unknown") h += "<br>" + waBtn("💬 WhatsApp par poochein", "Assalam o Alaikum, mera sawal: " + r.q);
      add(h);
    }, 350);
  }
  QUICK.forEach(function (q) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = q[0];
    b.onclick = function () { add(q[0], "me"); reply({ key: q[1] }); };
    quick.appendChild(b);
  });
  var greeted = false;
  function open(v) {
    box.classList.toggle("open", v);
    var dot = document.getElementById("scw-dot"); if (dot) dot.remove();
    if (v && !greeted) { greeted = true; add(A.hello); }
    if (v) setTimeout(function () { inp.focus(); }, 50);
  }
  btn.onclick = function () { open(!box.classList.contains("open")); };
  box.querySelector("#scw-x").onclick = function () { open(false); };
  box.querySelector("#scw-form").onsubmit = function (e) {
    e.preventDefault(); var q = inp.value.trim(); if (!q) return;
    add(q, "me"); inp.value = ""; reply(match(q));
  };
})();
