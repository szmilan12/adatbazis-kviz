(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $("#app");
  let Q, i, score, streak, wrong, locked;

  const shuffle = a => {
    a = a.slice();
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    return a;
  };
  const set = (sel, txt, root = document) => { $(sel, root).textContent = txt; };

  /* ---------- intro ---------- */
  function intro() {
    app.innerHTML = `
      <div class="scr hero">
        <div class="orb">🗄️</div>
        <h1>Adatbázis Kvíz</h1>
        <p class="lead">Teszteld a tudásod adatfüggetlenségből, relációs és ER-modellből, valamint a DML és DDL nyelvekből.</p>
        <div class="chips">
          ${["30 kérdés", "5 témakör", "Azonnali magyarázat", "Szériák 🔥"].map((t, n) => `<span class="chip" style="--i:${n}">${t}</span>`).join("")}
        </div>
        <button class="btn pulse" id="go">Indítás</button>
      </div>`;
    $("#go").onclick = start;
  }

  /* ---------- kvíz ---------- */
  function start() {
    Q = shuffle(QUESTIONS); i = 0; score = 0; streak = 0; wrong = [];
    app.innerHTML = `
      <div class="top">
        <span class="stat"><span id="cnt"></span></span>
        <span class="streak" id="st">🔥 <b id="sn">0</b></span>
        <span class="stat">Pont: <b id="sc">0</b></span>
      </div>
      <div class="prog"><i id="pg"></i></div>
      <div id="body"></div>`;
    show();
  }

  function show() {
    const d = Q[i];
    locked = false;
    set("#cnt", `${i + 1} / ${Q.length}`);
    $("#pg").style.width = (i / Q.length * 100) + "%";
    const opts = shuffle([d[1], ...d[2]]);
    $("#body").innerHTML = `<div class="scr"><h2 class="q"></h2><div id="opts"></div><div id="fb"></div></div>`;
    set(".q", d[0]);
    opts.forEach((t, n) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.style.setProperty("--i", n);
      b.innerHTML = `<span class="k">${"ABCD"[n]}</span><span class="t"></span>`;
      set(".t", t, b);
      b.onclick = () => pick(b, t, d);
      $("#opts").appendChild(b);
    });
  }

  function pick(btn, t, d) {
    if (locked) return;
    locked = true;
    const ok = t === d[1];
    document.querySelectorAll(".opt").forEach(o => {
      o.disabled = true;
      if ($(".t", o).textContent === d[1]) o.classList.add("ok");
      else if (o !== btn) o.classList.add("dim");
    });
    const st = $("#st");
    if (ok) {
      score++; streak++;
      set("#sc", score);
      popScore();
    } else {
      btn.classList.add("no");
      wrong.push(d); streak = 0;
    }
    set("#sn", streak);
    st.classList.toggle("on", streak >= 2);
    if (ok && streak >= 2) { st.classList.remove("bump"); void st.offsetWidth; st.classList.add("bump"); }

    $("#fb").innerHTML = `<div class="exp"><b></b> <span></span></div><div class="nx"><button class="btn" id="nx"></button></div>`;
    set(".exp b", ok ? "Helyes! ✨" : "Nem egészen. 💡");
    set(".exp span", d[3]);
    set("#nx", i + 1 < Q.length ? "Következő →" : "Eredmény 🏁");
    $("#nx").onclick = next;
    $("#nx").focus({ preventScroll: true });
    $("#pg").style.width = ((i + 1) / Q.length * 100) + "%";
  }

  function popScore() {
    const el = $("#sc");
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.7)", color: "#34f0a0" }, { transform: "scale(1)" }], { duration: 400 });
  }

  function next() { i++; i < Q.length ? show() : end(); }

  /* ---------- eredmény ---------- */
  function end() {
    const p = Math.round(score / Q.length * 100);
    const msg = p >= 90 ? "Kiváló, profi vagy! 🏆" : p >= 70 ? "Szuper eredmény! 🚀" : p >= 50 ? "Megfelelt, de van még mit gyakorolni. 📚" : "Érdemes újra átolvasni az anyagot. 💪";
    app.innerHTML = `
      <div class="scr res">
        <div class="ring">
          <svg viewBox="0 0 120 120">
            <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient></defs>
            <circle class="tr" cx="60" cy="60" r="54"/>
            <circle class="fg" id="fg" cx="60" cy="60" r="54"/>
          </svg>
          <div class="num"><div><span id="pn">0</span>%<small><span id="sc2">0</span> / ${Q.length}</small></div></div>
        </div>
        <p class="msg"></p>
        <button class="btn" id="again">Új próba</button>
        <div id="rv"></div>
      </div>`;
    set(".msg", msg);
    $("#again").onclick = start;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      $("#fg").style.strokeDashoffset = 339.3 * (1 - p / 100);
    }));
    countUp($("#pn"), p, 1600);
    countUp($("#sc2"), score, 1600);
    if (p >= 70) confetti();

    if (wrong.length) {
      const rv = $("#rv");
      rv.className = "rev";
      rv.innerHTML = `<h3>Átnézendő kérdések (${wrong.length})</h3>`;
      wrong.forEach((d, n) => {
        const r = document.createElement("div");
        r.className = "ri"; r.style.setProperty("--i", n);
        r.innerHTML = `<strong></strong><span></span><br><em></em>`;
        set("strong", d[0], r); set("span", "Helyes: " + d[1], r); set("em", d[3], r);
        rv.appendChild(r);
      });
    }
  }

  function countUp(el, to, ms) {
    const t0 = performance.now();
    (function f(t) {
      const k = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- konfetti ---------- */
  function confetti() {
    const cv = $("#confetti"), cx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cx.scale(dpr, dpr);
    const cols = ["#22d3ee", "#7c5cff", "#ff4fa3", "#34f0a0", "#ffd24d"];
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2, y: innerHeight * .4,
      vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4,
      s: Math.random() * 8 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: cols[Math.floor(Math.random() * cols.length)]
    }));
    let life = 0;
    (function f() {
      cx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach(p => {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
        cx.globalAlpha = Math.max(0, 1 - life / 160);
        cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        cx.restore();
      });
      if (++life < 160) requestAnimationFrame(f);
      else cx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }

  /* ---------- billentyűk: 1-4 / A-D válasz, Enter következő ---------- */
  document.addEventListener("keydown", e => {
    const opts = document.querySelectorAll(".opt");
    if (!opts.length) return;
    if (!locked) {
      const n = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
      if (n >= 0 && opts[n]) opts[n].click();
    } else if (e.key === "ArrowRight") {
      const b = $("#nx"); if (b) b.click();
    }
  });

  intro();
})();
