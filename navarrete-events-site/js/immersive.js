/* NAVARRETE EVENTS — immersive interactions (no dependencies)
   1. Scroll-driven 3D ring (home)        3. Pinned horizontal gallery (project pages)
   2. Portfolio views: grid / collage / index / 3D / mosaic */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var raf = window.requestAnimationFrame.bind(window);

  /* ============================================================ 1 · RING */
  (function ring() {
    var sec = document.querySelector(".ed-ring"); if (!sec) return;
    var spin = sec.querySelector(".ring-spin");
    var cards = Array.prototype.slice.call(sec.querySelectorAll(".ring-card"));
    var title = sec.querySelector(".ring-title"), link = sec.querySelector(".ring-link");
    var n = cards.length, R = 400, rot = 0, target = 0, front = -1;
    function layout() {
      var vw = window.innerWidth, mob = vw < 760;
      var cw = mob ? Math.min(vw * 0.46, 220) : Math.min(Math.max(vw * 0.2, 210), 320);
      spin.style.setProperty("--cw", cw + "px");
      R = (cw / 2) / Math.tan(Math.PI / n) * 1.14;
      cards.forEach(function (c, i) { c.style.transform = "rotateY(" + (i * 360 / n) + "deg) translateZ(" + R + "px)"; });
      read();
    }
    function read() {
      var r = sec.getBoundingClientRect();
      var total = sec.offsetHeight - window.innerHeight;
      var pr = clamp(-r.top / Math.max(total, 1), 0, 1);
      target = -pr * 360 * 0.93;
    }
    function setFront(i) {
      if (i === front) return; front = i;
      cards.forEach(function (c, k) { c.classList.toggle("is-front", k === i); });
      var c = cards[i]; if (!c) return;
      title.textContent = c.getAttribute("data-title"); link.setAttribute("href", c.getAttribute("href"));
    }
    function tick() {
      rot += (target - rot) * (reduce ? 1 : 0.085);
      spin.style.transform = "translateZ(" + (-R) + "px) rotateX(-3deg) rotateY(" + rot + "deg)";
      var idx = Math.round(-rot / (360 / n)); idx = ((idx % n) + n) % n; setFront(idx);
      raf(tick);
    }
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", layout);
    layout(); setFront(0); raf(tick);
  })();

  /* ============================================================ 2 · PORTFOLIO VIEWS */
  (function views() {
    var sec = document.getElementById("work-grid"); if (!sec) return;
    var grid = document.getElementById("portfolio-grid");
    var btns = Array.prototype.slice.call(document.querySelectorAll(".pf-views button"));
    var prev = sec.querySelector(".pf-prev"), next = sec.querySelector(".pf-next"), count = sec.querySelector(".pf-count");
    var view = "collage", active = 0, moved = false, sx = null;

    function tagMobile() {
      var vis = visible(), n = vis.length;
      grid.querySelectorAll(".p-item").forEach(function (it) { it.removeAttribute("data-mpos"); });
      vis.forEach(function (it, i) {
        var pos = i % 3 === 0 ? "full" : (i % 3 === 1 ? "a" : "b");
        if (i === n - 1 && (pos === "a")) pos = "full";      // never leave a lonely half-row
        it.setAttribute("data-mpos", pos);
        it.setAttribute("data-gpos", (i === n - 1 && n % 2 === 1) ? "orphan" : "");
      });
    }
    function visible() { return Array.prototype.slice.call(grid.querySelectorAll(".p-item:not(.is-hidden)")); }
    function clearInline() {
      grid.querySelectorAll(".p-item").forEach(function (it) { it.style.transform = ""; it.style.opacity = ""; it.style.zIndex = ""; it.style.pointerEvents = ""; it.classList.remove("is-active"); });
      grid.style.height = ""; grid.removeAttribute("tabindex");
    }
    function layout3d() {
      if (view !== "3d") return;
      var items = visible(); if (!items.length) return;
      active = clamp(active, 0, items.length - 1);
      var vw = window.innerWidth, mob = vw < 760;
      var cw = mob ? Math.min(vw * 0.6, 270) : Math.min(vw * 0.23, 330), ch = cw * 4 / 3;
      grid.style.setProperty("--cfw", cw + "px"); grid.style.setProperty("--cfh", ch + "px");
      grid.style.height = (ch + (mob ? 150 : 170)) + "px";
      var gapX = cw * (mob ? 0.66 : 0.74), spread = mob ? 2 : 4;
      grid.querySelectorAll(".p-item.is-hidden").forEach(function (it) { it.style.transform = ""; });
      items.forEach(function (it, i) {
        var o = i - active, a = Math.abs(o), s = o === 0 ? 0 : (o > 0 ? 1 : -1);
        var tx = o * gapX + s * cw * 0.2, tz = -a * (mob ? 150 : 220), ry = -s * Math.min(a, 2.4) * (mob ? 24 : 32);
        it.style.transform = "translate3d(" + tx + "px,0," + tz + "px) rotateY(" + ry + "deg)";
        var off = a > spread;
        it.style.opacity = off ? 0 : (1 - a * 0.1);
        it.style.zIndex = 50 - a; it.style.pointerEvents = off ? "none" : "auto";
        it.classList.toggle("is-active", o === 0);
      });
      if (count) count.textContent = ("0" + (active + 1)).slice(-2) + " / " + ("0" + items.length).slice(-2);
      if (prev) prev.disabled = active === 0; if (next) next.disabled = active === items.length - 1;
      grid.setAttribute("tabindex", "0");
    }
    function step(d) { active += d; layout3d(); }

    function setView(v) {
      view = v; sec.setAttribute("data-view", v);
      btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-view") === v ? "true" : "false"); });
      try { sessionStorage.setItem("nv_pfview", v); } catch (e) {}
      tagMobile(); clearInline(); if (v === "3d") { active = Math.floor(visible().length / 2); layout3d(); }
      preview.hide();
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { setView(b.getAttribute("data-view")); }); });

    /* 3D interactions */
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    grid.addEventListener("pointerdown", function (e) { if (view !== "3d") return; sx = e.clientX; moved = false; });
    grid.addEventListener("pointermove", function (e) {
      if (view !== "3d" || sx === null) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 55) { step(dx < 0 ? 1 : -1); sx = e.clientX; moved = true; }
    });
    window.addEventListener("pointerup", function () { sx = null; });
    grid.addEventListener("click", function (e) {
      if (view !== "3d") return;
      var it = e.target.closest(".p-item"); if (!it) return;
      if (moved) { e.preventDefault(); moved = false; return; }
      if (!it.classList.contains("is-active")) { e.preventDefault(); var i = visible().indexOf(it); if (i > -1) { active = i; layout3d(); } }
    }, true);
    grid.addEventListener("keydown", function (e) {
      if (view !== "3d") return;
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    window.addEventListener("resize", layout3d);
    document.addEventListener("click", function (e) { // filter chips run first (main.js), then re-layout
      if (e.target.closest && e.target.closest(".filter-chip")) setTimeout(function () { tagMobile(); active = Math.floor(visible().length / 2); layout3d(); }, 20);
    });

    /* index view: preview that follows the cursor */
    var preview = (function () {
      var box = document.createElement("div"); box.className = "ix-preview"; box.innerHTML = "<img alt=''>"; document.body.appendChild(box);
      var img = box.firstChild, x = 0, y = 0, tx = 0, ty = 0, on = false, running = false;
      function loop() { x += (tx - x) * 0.14; y += (ty - y) * 0.14; box.style.transform = "translate3d(" + (x + 28) + "px," + (y - box.offsetHeight / 2) + "px,0) rotate(" + ((tx - x) * 0.04) + "deg)"; if (on || Math.abs(tx - x) > 0.5) raf(loop); else running = false; }
      function show(src) { img.src = src; box.classList.add("is-on"); on = true; if (!running) { running = true; raf(loop); } }
      function hide() { box.classList.remove("is-on"); on = false; }
      grid.addEventListener("mousemove", function (e) { if (view !== "index") return; tx = e.clientX; ty = e.clientY; });
      grid.addEventListener("mouseover", function (e) {
        if (view !== "index") return; var it = e.target.closest(".p-item"); if (!it) return;
        var im = it.querySelector("img"); if (!x && !y) { x = tx; y = ty; } show(im.currentSrc || im.src);
      });
      grid.addEventListener("mouseleave", hide);
      return { hide: hide };
    })();

    var saved = null; try { saved = sessionStorage.getItem("nv_pfview"); } catch (e) {}
    setView(saved && btns.some(function (b) { return b.getAttribute("data-view") === saved; }) ? saved : "collage");
  })();

  /* ============================================================ 3 · HORIZONTAL GALLERY */
  document.querySelectorAll(".ev-hs").forEach(function (sec) {
    var track = sec.querySelector(".ev-hs-track"), fill = sec.querySelector(".ev-hs-bar i"), cnt = sec.querySelector(".ev-hs-count");
    var tiles = Array.prototype.slice.call(track.querySelectorAll("a.lightbox-trigger"));
    var tw = 0, vw = 0, vh = 0;
    function size() {
      vw = window.innerWidth; vh = window.innerHeight; tw = track.scrollWidth;
      sec.style.height = Math.max(vh, tw - vw + vh * 1.15) + "px";
      update();
    }
    function update() {
      var r = sec.getBoundingClientRect(), total = sec.offsetHeight - vh;
      var pr = clamp(-r.top / Math.max(total, 1), 0, 1), x = -pr * Math.max(tw - vw, 0);
      track.style.transform = "translate3d(" + x + "px,0,0)";
      if (fill) fill.style.transform = "scaleX(" + pr.toFixed(4) + ")";
      var mid = vw / 2, best = 0, bd = 1e9;
      if (!reduce) tiles.forEach(function (t, i) {
        var b = t.getBoundingClientRect(), d = (b.left + b.width / 2) - mid, a = Math.abs(d) / vw;
        var s = 1 - Math.min(a, 0.6) * 0.16; t.style.transform = "perspective(900px) scale(" + s.toFixed(3) + ") rotateY(" + (clamp(d / vw, -1, 1) * -8).toFixed(2) + "deg)";
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      });
      if (cnt) cnt.textContent = ("0" + (best + 1)).slice(-2) + " / " + ("0" + tiles.length).slice(-2);
    }
    window.addEventListener("scroll", function () { raf(update); }, { passive: true });
    window.addEventListener("resize", size); window.addEventListener("load", size); size();
  });
})();
