/* NAVARRETE EVENTS — gallery layouts that need a little JS (no dependencies) */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raf = window.requestAnimationFrame.bind(window);
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(s) { var x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); }
  function pad(n) { return ("0" + n).slice(-2); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function progress(sec) { var r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(sec.offsetHeight - window.innerHeight, 1), 0, 1); }
  function onScroll(fn) { var t = false; window.addEventListener("scroll", function () { if (!t) { t = true; raf(function () { t = false; fn(); }); } }, { passive: true }); window.addEventListener("resize", fn); fn(); }

  /* ------------------------------------------------ TUNNEL: camera flies through photos */
  each(".gs-tunnel", function (sec) {
    var world = sec.querySelector(".gs-tunnel-world"), cards = Array.prototype.slice.call(world.querySelectorAll(".gs-tcard"));
    var bar = sec.querySelector(".gs-pbar b"), cnt = sec.querySelector(".gs-hud i");
    var depth = 1, pos = [];
    function build() {
      var vw = window.innerWidth, vh = window.innerHeight, mob = vw < 760, n = cards.length;
      var cw = mob ? vw * 0.5 : Math.min(vw * 0.2, 320), ch = cw * 1.3, gap = mob ? 380 : 400;
      cards.forEach(function (c, i) {
        var side = i % 2 ? 1 : -1, lane = (mob ? 0.2 : 0.2) + rnd(i + 2) * (mob ? 0.14 : 0.16);
        var x = side * vw * lane, y = (rnd(i + 9) - 0.5) * vh * (mob ? 0.5 : 0.36), z = -i * gap * 0.62 - 120;
        var ry = -side * (mob ? 14 : 20) * (0.6 + rnd(i + 4) * 0.6);
        c.style.cssText += "width:" + cw + "px;height:" + ch + "px;margin:" + (-ch / 2) + "px 0 0 " + (-cw / 2) + "px;transform:translate3d(" + x + "px," + y + "px," + z + "px) rotateY(" + ry + "deg)";
        pos[i] = z;
      });
      depth = -pos[n - 1] + 260;
    }
    function update() {
      var p = progress(sec), cam = p * depth, best = 0, bd = 1e9;
      world.style.transform = "translate3d(0,0," + cam + "px)";
      cards.forEach(function (c, i) {
        var rel = pos[i] + cam, o = clamp((rel + 3200) / 1400, 0, 1) * clamp(1 - (rel - 160) / 460, 0, 1);
        var vis = o > 0.01; c.style.visibility = vis ? "visible" : "hidden"; c.style.opacity = o.toFixed(2); c.style.pointerEvents = o > 0.5 ? "auto" : "none";
        if (Math.abs(rel + 300) < bd) { bd = Math.abs(rel + 300); best = i; }
      });
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      if (cnt) cnt.textContent = pad(best + 1) + " / " + pad(cards.length);
    }
    build(); window.addEventListener("resize", function () { build(); update(); }); onScroll(update);
  });

  /* ------------------------------------------------ STACK: cards pile up */
  each(".gs-stack", function (box) {
    var items = Array.prototype.slice.call(box.querySelectorAll(".gs-stack-item"));
    function update() {
      items.forEach(function (it, i) {
        var nx = items[i + 1]; if (!nx) return;
        var st = parseFloat(getComputedStyle(it).top) || 0, h = it.offsetHeight;
        var d = clamp((st + h * 0.92 - nx.getBoundingClientRect().top) / (h * 0.92), 0, 1);
        it.style.transform = "scale(" + (1 - d * 0.07).toFixed(3) + ")";
        it.style.filter = "brightness(" + (1 - d * 0.32).toFixed(2) + ")";
      });
    }
    onScroll(update);
  });

  /* ------------------------------------------------ SPY: sticky spotlight follows the list */
  each(".gs-spy", function (box) {
    var imgs = box.querySelectorAll(".gs-spy-stage img"), list = Array.prototype.slice.call(box.querySelectorAll(".gs-spy-list a")), cnt = box.querySelector(".gs-spy-count");
    function set(i) { imgs.forEach(function (im, k) { im.classList.toggle("is-on", k === i); }); list.forEach(function (a, k) { a.classList.toggle("is-on", k === i); }); if (cnt) cnt.textContent = pad(i + 1) + " / " + pad(list.length); }
    set(0);
    var mob = function () { return window.innerWidth < 760; };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(list.indexOf(e.target)); }); }, { rootMargin: mob() ? "-52% 0px -40% 0px" : "-45% 0px -45% 0px" });
    list.forEach(function (a) { io.observe(a); });
  });

  /* ------------------------------------------------ COLS: parallax columns */
  each(".gs-cols", function (box) {
    var anchors = Array.prototype.slice.call(box.querySelectorAll(":scope > a")), cols = [];
    function build() {
      var n = window.innerWidth < 760 ? 2 : 3;
      cols.forEach(function (c) { c.parentNode && c.parentNode.removeChild(c); }); cols = [];
      var h = []; for (var i = 0; i < n; i++) { var c = document.createElement("div"); c.className = "gs-col"; box.appendChild(c); cols.push(c); h.push(0); }
      anchors.forEach(function (a) { var im = a.querySelector("img"), r = (+im.getAttribute("height")) / (+im.getAttribute("width")); var k = h.indexOf(Math.min.apply(null, h)); cols[k].appendChild(a); h[k] += r; });
      update();
    }
    function update() {
      var r = box.getBoundingClientRect(), p = clamp((window.innerHeight - r.top) / (r.height + window.innerHeight), 0, 1), amp = window.innerWidth < 760 ? 70 : 150;
      cols.forEach(function (c, i) { c.style.transform = "translate3d(0," + ((i % 2 ? 1 : -1) * (p - 0.5) * 2 * amp).toFixed(1) + "px,0)"; });
    }
    build(); window.addEventListener("resize", build); onScroll(update);
  });

  /* ------------------------------------------------ reveal helper (lookbook spreads, etc.) */
  if ("IntersectionObserver" in window) {
    var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }); }, { threshold: 0.12 });
    each(".gs-rv, .gs-spread", function (el) { rio.observe(el); });
  } else { each(".gs-rv, .gs-spread", function (el) { el.classList.add("in"); }); }
  each(".gs-spread .big-no", function (el) {
    onScroll(function () { var r = el.parentNode.getBoundingClientRect(); el.style.marginTop = ((r.top + r.height / 2 - window.innerHeight / 2) * -0.18).toFixed(0) + "px"; });
  });

  /* ------------------------------------------------ ORBIT: inside a 360° ring */
  each(".gs-orbit", function (sec) {
    var pin = sec.querySelector(".gs-orbit-pin"), scene = sec.querySelector(".gs-orbit-scene"), world = sec.querySelector(".gs-orbit-world");
    var cards = Array.prototype.slice.call(world.querySelectorAll(".gs-ocard")), cnt = sec.querySelector(".gs-hud i"), bar = sec.querySelector(".gs-pbar b");
    var n = cards.length, R = 800, extra = 0, drag = null, cur = 0;
    function build() {
      var vw = window.innerWidth, mob = vw < 760, cw = mob ? Math.min(vw * 0.66, 300) : Math.min(vw * 0.24, 360), ch = cw * 1.28;
      R = (cw / 2) / Math.tan(Math.PI / n) * 1.12; scene.style.perspective = R + "px";
      cards.forEach(function (c, i) { c.style.cssText += "width:" + cw + "px;height:" + ch + "px;margin:" + (-ch / 2) + "px 0 0 " + (-cw / 2) + "px;transform:rotateY(" + (i * 360 / n) + "deg) translateZ(" + (-R) + "px)"; });
    }
    function update() {
      var p = progress(sec), ry = -p * 360 * 0.96 + extra; cur = ry;
      world.style.transform = "translateZ(" + R + "px) rotateY(" + ry + "deg)";
      var best = 0, bd = 999;
      cards.forEach(function (c, i) {
        var a = ((i * 360 / n + ry) % 360 + 540) % 360 - 180, aa = Math.abs(a);
        var o = clamp(1 - (aa - 38) / 30, 0, 1); c.style.opacity = o.toFixed(2); c.style.visibility = o > 0.01 ? "visible" : "hidden"; c.style.pointerEvents = aa < 40 ? "auto" : "none";
        if (aa < bd) { bd = aa; best = i; }
      });
      if (cnt) cnt.textContent = pad(best + 1) + " / " + pad(n);
      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    pin.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, e: extra }; });
    window.addEventListener("pointermove", function (e) { if (drag) { extra = drag.e + (e.clientX - drag.x) * 0.25; update(); } });
    window.addEventListener("pointerup", function () { drag = null; });
    build(); window.addEventListener("resize", function () { build(); update(); }); onScroll(update);
  });

  /* ------------------------------------------------ ACCORDION strips */
  each(".gs-acc-row", function (row) {
    var strips = Array.prototype.slice.call(row.querySelectorAll("a")), touch = window.matchMedia("(hover: none)").matches;
    function open(a) { strips.forEach(function (s) { s.classList.toggle("is-open", s === a); }); }
    strips.forEach(function (a) {
      a.addEventListener("mouseenter", function () { if (!touch) open(a); });
      a.addEventListener("click", function (e) { if (!a.classList.contains("is-open")) { e.preventDefault(); e.stopPropagation(); open(a); } }, true);
    });
  });

  /* ------------------------------------------------ CINEMA viewer */
  each(".gs-cine", function (box) {
    var slides = Array.prototype.slice.call(box.querySelectorAll(".gs-cine-stage a")), thumbs = Array.prototype.slice.call(box.querySelectorAll(".gs-cine-thumbs button"));
    var cnt = box.querySelector(".gs-cine-count"), i = 0, timer = null, sx = null;
    function show(k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle("is-on", j === i); var fg = s.querySelector(".fg"); if (fg && j === i) { fg.style.animation = "none"; fg.offsetHeight; fg.style.animation = ""; } });
      thumbs.forEach(function (t, j) { t.classList.toggle("is-on", j === i); });
      var t = thumbs[i]; if (t && t.parentNode) t.parentNode.scrollTo({ left: t.offsetLeft - t.parentNode.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
      if (cnt) cnt.textContent = pad(i + 1) + " / " + pad(slides.length);
    }
    function auto() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5200); }
    box.querySelector(".gs-cine-prev").addEventListener("click", function () { show(i - 1); auto(); });
    box.querySelector(".gs-cine-next").addEventListener("click", function () { show(i + 1); auto(); });
    thumbs.forEach(function (t, j) { t.addEventListener("click", function () { show(j); auto(); }); });
    var st = box.querySelector(".gs-cine-stage");
    st.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    st.addEventListener("pointerup", function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 50) { show(i + (e.clientX < sx ? 1 : -1)); auto(); } sx = null; });
    document.addEventListener("keydown", function (e) { var r = box.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0 && !document.body.classList.contains("no-scroll")) { if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); } });
    show(0); auto();
  });

  /* ------------------------------------------------ WALL: tilted plane flattens on scroll */
  each(".gs-wall", function (sec) {
    var plane = sec.querySelector(".gs-wall-plane");
    function update() {
      var p = clamp(progress(sec) * 1.35, 0, 1), e = 1 - Math.pow(1 - p, 3), mob = window.innerWidth < 760;
      plane.style.transform = "rotateX(" + (56 * (1 - e)).toFixed(2) + "deg) rotateZ(" + (-30 * (1 - e)).toFixed(2) + "deg) scale(" + (1 + (mob ? 0.5 : 0.4) * (1 - e)).toFixed(3) + ") translateY(" + (-6 * (1 - e)).toFixed(1) + "%)";
    }
    onScroll(update);
  });
})();
