/* rain */
(function () {
  var c = document.getElementById("rain");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, drops = [], slant = 0.2;
  function mk(anywhere) {
    return { x: Math.random() * (W + 160) - 20, y: anywhere ? Math.random() * H : -40, l: 10 + Math.random() * 20, v: 6 + Math.random() * 6, a: 0.2 + Math.random() * 0.3, w: Math.random() < 0.3 ? 1.4 : 1, c: Math.random() < 0.4 ? "255,255,255" : "110,100,190" };
  }
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    var n = Math.max(40, Math.min(80, Math.round(W * H / 15000)));
    drops = [];
    for (var i = 0; i < n; i++) drops.push(mk(true));
    if (reduce) draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      ctx.strokeStyle = "rgba(" + d.c + "," + (d.c === "255,255,255" ? d.a * 0.9 : d.a * 0.4) + ")";
      ctx.lineWidth = d.w;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * slant, d.y + d.l); ctx.stroke();
    }
  }
  function step() {
    draw();
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      d.y += d.v; d.x -= d.v * slant;
      if (d.y > H + 40 || d.x < -40) drops[i] = mk(false);
    }
    requestAnimationFrame(step);
  }
  size();
  window.addEventListener("resize", size);
  if (!reduce) requestAnimationFrame(step);
})();

/* deterrents only: nothing here can truly stop someone who wants the source */
(function () {
  var locked = false;
  function lock() {
    if (locked) return;
    locked = true;
    try {
      var n = document.querySelectorAll(".app, .splash, .sky, #rain");
      for (var i = 0; i < n.length; i++) n[i].remove();
      var imgs = document.querySelectorAll("img");
      for (var j = 0; j < imgs.length; j++) imgs[j].remove();
    } catch (e) {}
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#d9cdea;color:#373162;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px/1.7 system-ui,sans-serif";
    d.textContent = "몰래 보는 건 안 돼요! 개발자 도구를 끄고 새로고침해 주세요.";
    document.body.appendChild(d);
  }
  function stop(e) { e.preventDefault(); }
  document.addEventListener("contextmenu", stop);
  document.addEventListener("dragstart", stop);
  document.addEventListener("selectstart", stop);
  document.addEventListener("copy", stop);
  document.addEventListener("cut", stop);
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    var bad = e.key === "F12" ||
      (mod && e.shiftKey && (k === "i" || k === "j" || k === "c" || k === "k")) ||
      (mod && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) ||
      (mod && (k === "u" || k === "s" || k === "p"));
    if (bad) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  setInterval(function () {
    var t = performance.now();
    (function () { debugger; })();
    if (performance.now() - t > 120) lock();
  }, 1000);
  var desktop = window.top === window.self && window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (desktop) {
    setInterval(function () {
      if (window.outerWidth - window.innerWidth > 200 || window.outerHeight - window.innerHeight > 300) lock();
    }, 1000);
  }
})();

/* screenshot shield (best effort) */
(function () {
  var sh = document.getElementById("shield");
  if (!sh) return;
  var timer = 0;
  function cover(ms) {
    sh.classList.add("on");
    clearTimeout(timer);
    if (ms) timer = setTimeout(function () { if (!document.hidden && document.hasFocus()) sh.classList.remove("on"); }, ms);
  }
  function uncover() { clearTimeout(timer); sh.classList.remove("on"); }
  window.addEventListener("blur", function () { cover(0); });
  window.addEventListener("focus", uncover);
  document.addEventListener("visibilitychange", function () { if (document.hidden) cover(0); else uncover(); });
  window.addEventListener("pagehide", function () { cover(0); });
  window.addEventListener("beforeprint", function () { cover(0); });
  window.addEventListener("afterprint", uncover);
  function shot(e) {
    var k = (e.key || "").toLowerCase();
    var hit = k === "printscreen" || k === "snapshot" || e.keyCode === 44 ||
      ((e.metaKey || e.ctrlKey) && e.shiftKey && (k === "s" || k === "3" || k === "4" || k === "5" || k === "#" || k === "$" || k === "%"));
    if (!hit) return;
    cover(2500);
    try { navigator.clipboard && navigator.clipboard.writeText(" "); } catch (x) {}
    try { e.preventDefault(); } catch (x2) {}
  }
  window.addEventListener("keydown", shot, true);
  window.addEventListener("keyup", shot, true);
})();

/* rain over the photo */
(function () {
  var c = document.getElementById("rain2");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, drops = [], rings = [], slant = 0.2, lastRing = 0;
  function mk(any) { return { x: Math.random() * (W + 120) - 10, y: any ? Math.random() * H : -40, l: 14 + Math.random() * 22, v: 7 + Math.random() * 7, a: 0.35 + Math.random() * 0.5, w: Math.random() < 0.25 ? 1.6 : 1 }; }
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = c.clientWidth; H = c.clientHeight;
    if (!W || !H) return;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    drops = [];
    var n = Math.max(50, Math.round(W * H / 5200));
    for (var i = 0; i < n; i++) drops.push(mk(true));
    if (reduce) draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      ctx.strokeStyle = "rgba(255,255,255," + d.a + ")";
      ctx.lineWidth = d.w;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * slant, d.y + d.l); ctx.stroke();
    }
    for (var r = 0; r < rings.length; r++) {
      var g = rings[r];
      ctx.strokeStyle = "rgba(255,255,255," + (0.55 * (1 - g.t)) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, 4 + g.t * 26, (4 + g.t * 26) * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function step(now) {
    if (c.offsetParent !== null) {
      if (!W) size();
      if (now - lastRing > 260) { lastRing = now; rings.push({ x: Math.random() * W, y: H * (0.68 + Math.random() * 0.2), t: 0 }); }
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        d.y += d.v; d.x -= d.v * slant;
        if (d.y > H + 40 || d.x < -40) drops[i] = mk(false);
      }
      for (var r = rings.length - 1; r >= 0; r--) { rings[r].t += 0.025; if (rings[r].t >= 1) rings.splice(r, 1); }
      draw();
    }
    requestAnimationFrame(step);
  }
  size();
  window.addEventListener("resize", size);
  if (!reduce) requestAnimationFrame(step);
})();

/* app shell: tabs, splash, deck dots */
(function () {
  var screens = document.querySelectorAll(".screen");
  var tabs = document.querySelectorAll(".tab");
  var holder = document.getElementById("screens");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(id) {
    if (!/^(home|field|dislike)$/.test(id) || !document.getElementById(id)) id = "home";
    for (var i = 0; i < screens.length; i++) screens[i].classList.toggle("on", screens[i].id === id);
    for (var j = 0; j < tabs.length; j++) {
      var on = tabs[j].getAttribute("data-go") === id;
      tabs[j].classList.toggle("on", on);
      if (on) tabs[j].setAttribute("aria-current", "page"); else tabs[j].removeAttribute("aria-current");
    }
    if (holder) holder.scrollTop = 0;
  }
  function fromHash() { show((location.hash || "#home").slice(1)); }
  window.addEventListener("hashchange", fromHash);
  fromHash();
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-go]") : null;
    if (b) { e.preventDefault(); location.hash = b.getAttribute("data-go"); }
  });

  var deck = document.getElementById("deck");
  var dots = document.querySelectorAll(".dots button");
  var arrows = document.querySelectorAll(".arr");
  if (deck && dots.length) {
    var cards = deck.children, cur = 0;
    var nearest = function () {
      var mid = deck.scrollLeft + deck.clientWidth / 2, best = 0, bd = 1e9;
      for (var i = 0; i < cards.length; i++) {
        var d = Math.abs(cards[i].offsetLeft + cards[i].offsetWidth / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    };
    var paint = function () {
      cur = nearest();
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle("on", k === cur);
      for (var m = 0; m < arrows.length; m++) {
        var dir = +arrows[m].getAttribute("data-dir");
        arrows[m].disabled = (dir < 0 && cur === 0) || (dir > 0 && cur === cards.length - 1);
      }
    };
    var go = function (i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var c = cards[i];
      deck.scrollTo({ left: c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    };
    deck.addEventListener("scroll", function () { window.requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener("resize", paint);
    for (var a1 = 0; a1 < arrows.length; a1++) {
      arrows[a1].addEventListener("click", function (e) { go(nearest() + (+e.currentTarget.getAttribute("data-dir"))); });
    }
    for (var d1 = 0; d1 < dots.length; d1++) {
      (function (k) { dots[k].addEventListener("click", function () { go(k); }); })(d1);
    }
    // mouse drag (touch already swipes natively)
    var down = false, sx = 0, sl = 0;
    deck.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; sx = e.clientX; sl = deck.scrollLeft; deck.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) { if (down) deck.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; deck.classList.remove("drag");
      go(nearest());
    });
    paint();
  }

  var sp = document.getElementById("splash");
  if (sp) {
    var done = function () { sp.classList.add("out"); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 950); };
    if (reduce) done(); else setTimeout(done, 800);
  }
})();

/* field viewers: NAI V5 / RP slideshow, SUNO player */
(function () {
  var sheet = document.getElementById("sheet");
  if (!sheet) return;
  var body = document.getElementById("sheet-body");
  var titleEl = document.getElementById("sheet-title");
  var countEl = document.getElementById("sheet-count");
  var closeBtn = document.getElementById("sheet-close");
  var TITLES = { nai: "NAI V5", suno: "SUNO", rp: "Bot / RP" };
  var KINDS = ["nai", "suno", "rp"];
  var manifest = { nai: [], suno: [], rp: [] };
  var dbItems = { nai: [], suno: [], rp: [] };
  var dbc = null, assets = null, isOwner = false;
  var cur = null, lastFocus = null, audio = null, playingEl = null;
  var ICON_IMG = '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>';
  var ICON_NOTE = '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function items(k) { return (manifest[k] || []).concat(dbItems[k] || []); }
  function fmt(t) { if (!isFinite(t)) return "0:00"; var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ":" + (s < 10 ? "0" : "") + s; }

  fetch("media.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
    KINDS.forEach(function (k) { if (Array.isArray(j[k])) manifest[k] = j[k]; });
    if (cur) render();
  }).catch(function () {});

  /* owner tools (images only): optional */
  (async function () {
    try {
      if (!window.claude || !claude.use) return;
      var u = await claude.use("user");
      isOwner = !!(u && u.isOwner && u.isOwner());
      var db = await claude.use("db");
      if (db) {
        dbc = db.collection("media");
        dbc.onSnapshot(function (snap) {
          var out = { nai: [], suno: [], rp: [] };
          snap.forEach(function (d) { var v = d.data ? d.data() : d; if (v && out[v.kind]) { v.docId = d.id; out[v.kind].push(v); } });
          KINDS.forEach(function (k) { out[k].sort(function (a, b) { return (a.at || 0) - (b.at || 0); }); });
          dbItems = out; if (cur) render(true);
        }, function () {});
      }
      if (isOwner) assets = await claude.use("assets");
      if (cur) render(true);
    } catch (e) {}
  })();

  function reencode(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
        c.getContext("2d").drawImage(im, 0, 0);
        c.toBlob(function (b) { URL.revokeObjectURL(url); b ? res(b) : rej(new Error("encode")); }, "image/webp", 0.93);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error("load")); };
      im.src = url;
    });
  }

  function ownerBar(kind, parent) {
    return;
    var bar = el("div", "ownerbar");
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true; inp.hidden = true;
    var add = el("button", "pill", "+ 추가");
    add.type = "button";
    add.onclick = function () { inp.click(); };
    inp.onchange = async function () {
      var fs = Array.prototype.slice.call(inp.files); inp.value = "";
      for (var i = 0; i < fs.length; i++) {
        add.textContent = "올리는 중 " + (i + 1) + "/" + fs.length;
        try {
          var b = await reencode(fs[i]);
          var up = await assets.upload(b);
          await dbc.doc(String(Date.now()) + "-" + i).set({ kind: kind, src: up.url, assetId: up.id, at: Date.now() + i });
        } catch (e) { add.textContent = "실패 — 다시 시도"; return; }
      }
      add.textContent = "+ 추가";
    };
    bar.appendChild(add); bar.appendChild(inp); parent.appendChild(bar);
    return bar;
  }

  function renderSlides(kind) {
    var list = items(kind);
    body.textContent = "";
    if (!list.length) {
      var e = el("div", "empty", ICON_IMG + "<p>아직 이미지가 없어요.<br>곧 채워질 예정이에요.</p>");
      body.appendChild(e); ownerBar(kind, e); countEl.textContent = ""; return;
    }
    var box = el("div", "slides");
    list.forEach(function (it, i) {
      var s = el("div", "slide"), im = el("img"); im.src = it.src; im.alt = (TITLES[kind]) + " " + (i + 1); im.draggable = false; im.loading = i < 2 ? "eager" : "lazy";
      s.appendChild(im); box.appendChild(s);
    });
    body.appendChild(box);
    var bar = el("div", "viewbar");
    var prev = el("button", "arr", '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>'); prev.type = "button"; prev.setAttribute("aria-label", "이전");
    var num = el("span", "num");
    var next = el("button", "arr", '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>'); next.type = "button"; next.setAttribute("aria-label", "다음");
    bar.appendChild(prev); bar.appendChild(num); bar.appendChild(next); body.appendChild(bar);
    var ob = ownerBar(kind, bar);
    function idx() { return Math.max(0, Math.min(list.length - 1, Math.round(box.scrollLeft / box.clientWidth))); }
    function paint() { var n = idx() + 1; num.textContent = n + " / " + list.length; countEl.textContent = ""; }
    function go(n) { n = Math.max(0, Math.min(list.length - 1, n)); box.scrollTo({ left: n * box.clientWidth, behavior: "smooth" }); }
    box.addEventListener("scroll", paint, { passive: true });
    prev.onclick = function () { go(idx() - 1); };
    next.onclick = function () { go(idx() + 1); };
    box._go = go; box._idx = idx;
    var down = false, sx = 0, sl = 0;
    box.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; sx = e.clientX; sl = box.scrollLeft; box.classList.add("drag"); });
    window.addEventListener("pointermove", function (e) { if (down) box.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener("pointerup", function () { if (!down) return; down = false; box.classList.remove("drag"); go(idx()); });
    paint();
  }

  function stopAudio() {
    if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
    audio = null; playingEl = null;
  }

  function renderSongs() {
    var list = items("suno");
    body.textContent = ""; countEl.textContent = list.length ? list.length + "곡" : "";
    if (!list.length) { body.appendChild(el("div", "empty", ICON_NOTE + "<p>아직 노래가 없어요.<br>곧 채워질 예정이에요.</p>")); return; }
    var ul = el("ul", "songs");
    list.forEach(function (it, i) {
      var li = el("li", "song");
      var pb = el("button", "pb", '<svg class="pl" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="pa" viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.4z"/></svg>');
      pb.type = "button"; pb.setAttribute("aria-label", (it.title || "노래") + " 재생");
      var m = el("div", "sm"); var b = el("b"); b.textContent = it.title || ("Track " + (i + 1));
      var em = el("em", null, "0:00"); var pr = el("div", "prog", "<i></i>");
      m.appendChild(b); m.appendChild(em); m.appendChild(pr);
      li.appendChild(pb); li.appendChild(m); ul.appendChild(li);
      var bar = pr.firstChild;
      function sync() { if (!audio || playingEl !== li) return; var d = audio.duration || 0; bar.style.width = d ? (audio.currentTime / d * 100) + "%" : "0"; em.textContent = fmt(audio.currentTime) + (d ? " / " + fmt(d) : ""); }
      pb.onclick = function () {
        if (playingEl === li && audio) {
          if (audio.paused) { audio.play(); li.classList.add("playing"); } else { audio.pause(); li.classList.remove("playing"); }
          return;
        }
        var old = playingEl; stopAudio();
        if (old) { old.classList.remove("playing", "on"); }
        audio = new Audio(it.src); playingEl = li;
        li.classList.add("playing", "on");
        audio.addEventListener("timeupdate", sync);
        audio.addEventListener("loadedmetadata", sync);
        audio.addEventListener("ended", function () { li.classList.remove("playing"); bar.style.width = "0"; em.textContent = "0:00"; });
        audio.play().catch(function () { li.classList.remove("playing"); });
      };
      pr.onclick = function (e) {
        if (playingEl !== li || !audio || !audio.duration) return;
        var r = pr.getBoundingClientRect(); audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration; sync();
      };
    });
    body.appendChild(ul);
  }

  function render(keep) {
    if (!cur) return;
    if (cur === "suno") { if (!keep || !playingEl) renderSongs(); }
    else {
      var box = body.querySelector(".slides"), pos = box && box._idx ? box._idx() : 0;
      renderSlides(cur);
      if (keep && pos) { var nb = body.querySelector(".slides"); if (nb) nb.scrollLeft = pos * nb.clientWidth; }
    }
  }

  function open(kind) {
    cur = kind; lastFocus = document.activeElement;
    titleEl.textContent = TITLES[kind]; render();
    sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false");
    setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!cur) return;
    stopAudio(); cur = null;
    sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  closeBtn.addEventListener("click", close);
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-open]"); if (!c) return;
    if (c.closest("#deck") && c.closest("#deck").classList.contains("drag")) return;
    open(c.getAttribute("data-open"));
  });
  document.addEventListener("keydown", function (e) {
    var c = e.target.closest && e.target.closest("[data-open]");
    if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(c.getAttribute("data-open")); return; }
    if (!cur) return;
    if (e.key === "Escape") close();
    var box = body.querySelector(".slides");
    if (box && box._go) { if (e.key === "ArrowRight") box._go(box._idx() + 1); if (e.key === "ArrowLeft") box._go(box._idx() - 1); }
  });
  window.addEventListener("hashchange", close);
})();

/* home playlist player */
(function () {
  var root = document.getElementById("plist");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var play = $("pl-play"), next = $("pl-next"), t = $("pl-t"), bar = $("pl-bar"), fill = bar.firstChild, cEl = $("pl-c"), dEl = $("pl-d"), nEl = $("pl-n");
  var list = [], i = 0, a = null;
  function fmt(s) { if (!isFinite(s)) return "0:00"; return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
  function show() {
    var it = list[i]; t.textContent = it.title || ("Track " + (i + 1)); nEl.textContent = (i + 1) + " / " + list.length;
    fill.style.width = "0"; cEl.textContent = "0:00"; dEl.textContent = "0:00";
  }
  function load(auto) {
    if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
    a = new Audio(list[i].src); show();
    a.addEventListener("loadedmetadata", function () { dEl.textContent = fmt(a.duration); });
    a.addEventListener("timeupdate", function () { var d = a.duration || 0; fill.style.width = d ? a.currentTime / d * 100 + "%" : "0"; cEl.textContent = fmt(a.currentTime); });
    a.addEventListener("ended", function () { if (list.length > 1) { i = (i + 1) % list.length; load(true); } else { root.classList.remove("playing"); show(); } });
    if (auto) a.play().then(function () { root.classList.add("playing"); }).catch(function () { root.classList.remove("playing"); });
  }
  play.addEventListener("click", function () {
    if (!list.length) return;
    if (!a) load(true);
    else if (a.paused) { a.play().then(function () { root.classList.add("playing"); }).catch(function () {}); }
    else { a.pause(); root.classList.remove("playing"); }
  });
  next.addEventListener("click", function () { if (list.length < 2) return; i = (i + 1) % list.length; load(true); });
  bar.addEventListener("click", function (e) {
    if (!a || !a.duration) return; var r = bar.getBoundingClientRect();
    a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * a.duration;
  });
  fetch("media.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
    if (!Array.isArray(j.plist) || !j.plist.length) return;
    list = j.plist; show(); play.disabled = false; next.disabled = list.length < 2;
  }).catch(function () {});
})();

/* youtube audio via hidden player, driven by the custom playlist bar */
(function () {
  var root = document.getElementById("plist"); if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var play = $("pl-play"), t = $("pl-t"), bar = $("pl-bar"), fill = bar.firstChild, cEl = $("pl-c"), dEl = $("pl-d"), nEl = $("pl-n");
  var host = $("yt-hide");
  var ORIGIN = "https://www.youtube-nocookie.com", fr = null, dur = 0, cur = 0, state = -1;
  function fmt(s) { if (!isFinite(s)) return "0:00"; return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
  function send(func, args) { try { fr.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: args || [] }), ORIGIN); } catch (e) {} }
  function paint() {
    root.classList.toggle("playing", state === 1 || state === 3);
    fill.style.width = dur ? Math.min(100, cur / dur * 100) + "%" : "0";
    cEl.textContent = fmt(cur); dEl.textContent = fmt(dur);
  }
  window.addEventListener("message", function (e) {
    if (!fr || e.source !== fr.contentWindow) return;
    var d = e.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (x) { return; } }
    if (!d || typeof d !== "object") return;
    if (d.event === "onReady") { try { fr.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), ORIGIN); } catch (x) {} }
    var info = d.info; if (d.event === "infoDelivery" && info) {
      if (typeof info.currentTime === "number") cur = info.currentTime;
      if (typeof info.duration === "number" && info.duration > 0) dur = info.duration;
      if (typeof info.playerState === "number") state = info.playerState;
      paint();
    }
  });
  play.addEventListener("click", function () { if (!fr) return; if (state === 1 || state === 3) send("pauseVideo"); else send("playVideo"); });
  bar.addEventListener("click", function (e) { if (!fr || !dur) return; var r = bar.getBoundingClientRect(); send("seekTo", [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur, true]); });
  fetch("media.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
    var u = (j.youtube || "").trim(); if (!u || (Array.isArray(j.plist) && j.plist.length)) return;
    var id = (u.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/) || [])[1], ls = (u.match(/[?&]list=([\w-]+)/) || [])[1];
    if (!id && !ls) return;
    var q = "enablejsapi=1&controls=0&playsinline=1&rel=0&origin=" + encodeURIComponent(location.origin);
    fr = document.createElement("iframe");
    fr.src = ORIGIN + "/embed/" + (id || "videoseries") + "?" + q + (ls ? "&list=" + ls : "");
    fr.title = "YouTube audio"; fr.allow = "autoplay; encrypted-media";
    fr.addEventListener("load", function () { try { fr.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), ORIGIN); } catch (x) {} });
    host.appendChild(fr);
    t.textContent = "대답해 줘"; nEl.textContent = ""; play.disabled = false;
  }).catch(function () {});
})();

/* avatar lightbox */
(function () {
  var btn = document.getElementById("ava-btn"), lb = document.getElementById("lb"), img = document.getElementById("lb-img"), x = document.getElementById("lb-x");
  if (!btn || !lb) return;
  function open() { if (!img.getAttribute("src")) img.src = "images/avatar-large.webp"; lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); setTimeout(function () { x.focus({ preventScroll: true }); }, 60); }
  function close() { if (!lb.classList.contains("open")) return; lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); try { btn.focus({ preventScroll: true }); } catch (e) {} }
  btn.addEventListener("click", open);
  x.addEventListener("click", close);
  lb.addEventListener("click", function (e) { if (e.target !== img) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.addEventListener("hashchange", close);
})();
