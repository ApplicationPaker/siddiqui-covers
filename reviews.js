/* Siddiqui Covers – customer reviews (loaded from /api/reviews; new reviews show after approval) */
(function () {
  var box = document.getElementById("rv-list");
  if (!box) return;
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function stars(n) { var s = ""; for (var i = 1; i <= 5; i++) s += i <= n ? "★" : "☆"; return s; }
  function when(t) { try { return new Date(t).toLocaleDateString("en-GB", { month: "short", year: "numeric" }); } catch (e) { return ""; } }

  function render(list) {
    if (!list.length) {
      box.innerHTML = '<div class="rv-empty">Abhi reviews aa rahe hain. 🙏 Aap ne hum se cover liya hai? Neeche apna review likh kar sab se pehle share karein!</div>';
      return;
    }
    var total = 0;
    box.innerHTML = list.slice(0, 30).map(function (r) {
      total += r.stars;
      return '<article class="card rv-card"><div class="rv-stars" aria-label="' + r.stars + ' out of 5 stars">' + stars(r.stars) + '</div>' +
        '<p class="rv-text">"' + esc(r.text) + '"</p>' +
        '<p class="rv-who"><b>' + esc(r.name) + '</b> · ' + esc(r.city) + (r.car ? ' · ' + esc(r.car) : '') +
        '<br><small>' + esc(when(r.createdAt)) + '</small></p></article>';
    }).join("");
    var avg = document.getElementById("rv-avg");
    if (avg) avg.textContent = (total / Math.min(list.length, 30)).toFixed(1) + " ★ · " + list.length + " customer review" + (list.length > 1 ? "s" : "");
  }

  fetch("/api/reviews", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : { reviews: [] }; })
    .then(function (d) { render(d.reviews || []); })
    .catch(function () { render([]); });

  var form = document.getElementById("rv-form");
  if (!form) return;
  var picked = 5, starBtns = form.querySelectorAll(".rv-pick button");
  function paint() { starBtns.forEach(function (b, i) { b.classList.toggle("on", i < picked); }); }
  starBtns.forEach(function (b, i) { b.onclick = function () { picked = i + 1; paint(); }; });
  paint();

  var msg = document.getElementById("rv-ok"), btn = form.querySelector('button[type="submit"]');
  function say(t, ok) { msg.hidden = false; msg.textContent = t; msg.style.color = ok ? "#22c55e" : "#f87171"; }

  form.onsubmit = function (e) {
    e.preventDefault();
    var f = form.elements;
    btn.disabled = true; btn.textContent = "Bheja ja raha hai...";
    fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: f.name.value, city: f.city.value, car: f.car.value, text: f.text.value, stars: picked, website: f.website.value })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (res.ok) { form.reset(); picked = 5; paint(); say("Shukriya! 🙏 Aap ka review mil gaya hai, check hone ke baad website par nazar aayega.", true); }
        else say(res.d.error || "Review nahi bheja ja saka, dobara koshish karein.", false);
      })
      .catch(function () { say("Internet ka masla lag raha hai, dobara koshish karein.", false); })
      .then(function () { btn.disabled = false; btn.textContent = "Submit Review"; });
  };
})();
