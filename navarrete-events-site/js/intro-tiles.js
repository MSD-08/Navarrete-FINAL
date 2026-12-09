/* INTRO 3 — TILE WALL: a wall of 3D tiles flips to reveal a photo; sweep your cursor / finger to flip tiles into the next photo; ENTRAR shatters the wall. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i3";
  var wall = el.querySelector(".tl-wall"), tiles = [], cols = 0, rows = 0, tw = 0, th = 0, W = 0, H = 0, IMG = [], timer = 0, finishing = false, ambient = 0;
  var LAND = ["img/reveal/hero-reel-poster.jpg", "img/catalog/boda-jc/hero.jpg", "img/gala/garden-reception-wide.jpg", "img/reveal/allisson-after.jpg", "img/reveal/wedding-build-poster.jpg"];
  var PORT = ["img/fly/f01.jpg", "img/fly/f03.jpg", "img/fly/f04.jpg", "img/fly/f08.jpg", "img/fly/f11.jpg", "img/fly/f06.jpg"];

  function bg(u) { return "url(" + u + ")"; }
  function build() {
    W = innerWidth; H = innerHeight; var mob = W < 760;
    IMG = mob ? PORT : LAND; IMG.forEach(function (u) { var i = new Image(); i.src = u; });
    cols = mob ? 6 : 12; tw = W / cols; rows = Math.ceil(H / (tw * (mob ? 1.15 : 1))); th = H / rows;
    wall.innerHTML = ""; tiles = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var t = document.createElement("div"); t.className = "tl-tile";
      t.style.cssText = "left:" + (c * tw) + "px;top:" + (r * th) + "px;width:" + (tw + 0.6) + "px;height:" + (th + 0.6) + "px;transform:rotateY(0deg)";
      var f = '<div class="tl-face"></div>', b = '<div class="tl-face b"><div class="tl-slice" style="width:' + W + 'px;height:' + H + 'px;left:' + (-c * tw) + 'px;top:' + (-r * th) + 'px;background-image:' + bg(IMG[0]) + '"></div></div>';
      t.innerHTML = f + b; wall.appendChild(t);
      tiles.push({ el: t, c: c, r: r, n: 0, img: 0, back: t.querySelector(".b"), front: t.querySelector(".tl-face") });
    }
    // first reveal: wave from the centre
    var cx = cols / 2, cy = rows / 2;
    tiles.forEach(function (o) { var d = Math.hypot(o.c - cx, (o.r - cy) * 1.2); setTimeout(function () { flipTo(o, 1, true); }, 250 + d * 85); });
    setTimeout(function () { el.classList.add("is-formed"); }, 250 + Math.hypot(cx, cy) * 85 + 500);
  }
  function setFace(o, face, idx) {
    var sl = face.querySelector(".tl-slice");
    if (!sl) { sl = document.createElement("div"); sl.className = "tl-slice"; face.appendChild(sl); }
    sl.style.cssText = "width:" + W + "px;height:" + H + "px;left:" + (-o.c * tw) + "px;top:" + (-o.r * th) + "px;background-image:" + bg(IMG[idx % IMG.length]);
  }
  function flipTo(o, n, first) {
    // n = target flip count; faces alternate: even -> front, odd -> back
    var face = (n % 2) ? o.back : o.front;
    if (!first) { o.img = (o.img + 1) % IMG.length; setFace(o, face, o.img); } else { o.img = 0; }
    o.n = n; o.el.style.transform = "rotateY(" + (n * 180) + "deg)";
  }
  function flipNext(o) { if (finishing || o.busy) return; o.busy = true; flipTo(o, o.n + 1, false); setTimeout(function () { o.busy = false; }, 900); }
  function at(x, y) { var c = Math.floor(x / tw), r = Math.floor(y / th); return tiles[r * cols + c]; }
  function brush(x, y) { var o = at(x, y); if (!o) return; flipNext(o); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d, i) { if (Math.random() < 0.35) { var q = tiles[(o.r + d[1]) * cols + (o.c + d[0])]; if (q && o.r + d[1] >= 0 && o.c + d[0] >= 0 && o.c + d[0] < cols) setTimeout(function () { flipNext(q); }, 60 * (i + 1)); } }); }
  el.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons || e.pressure) brush(e.clientX, e.clientY); });
  el.addEventListener("pointerdown", function (e) { brush(e.clientX, e.clientY); });
  function ambientWave() {
    var o = tiles[(Math.random() * tiles.length) | 0]; if (!o) return;
    tiles.forEach(function (q) { var d = Math.hypot(q.c - o.c, (q.r - o.r) * 1.15); setTimeout(function () { flipNext(q); }, d * 70); });
  }
  function shatter() {
    if (finishing) return; finishing = true; clearInterval(ambient); try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    var cx = cols / 2, cy = rows / 2;
    el.querySelector(".tl-center").style.opacity = "0"; el.querySelector(".i-cta").style.opacity = "0";
    tiles.forEach(function (o) {
      var d = Math.hypot(o.c - cx, (o.r - cy) * 1.2), dx = (o.c - cx), dy = (o.r - cy);
      setTimeout(function () {
        o.el.classList.add("fly");
        o.el.style.transform = "translate3d(" + (dx * 90 + (Math.random() - 0.5) * 200) + "px," + (dy * 90 + (Math.random() - 0.5) * 200) + "px," + (700 + Math.random() * 900) + "px) rotateX(" + ((Math.random() - 0.5) * 220) + "deg) rotateY(" + (o.n * 180 + (Math.random() - 0.5) * 220) + "deg) rotateZ(" + ((Math.random() - 0.5) * 120) + "deg)";
      }, d * 55);
    });
    setTimeout(function () { el.classList.add("is-leaving"); }, 700);
    setTimeout(finish, 2000);
  }
  function finish() { root.classList.remove("has-intro"); root.classList.add("fly-done"); clearInterval(ambient); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }
  el.querySelector(".i-skip").addEventListener("click", shatter); el.querySelector(".i-enter").addEventListener("click", shatter);
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === "Escape") shatter(); });
  el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (!finishing) build(); }, 250); });
  build(); if (window.NavarreteApplyLang) window.NavarreteApplyLang();
  setTimeout(function () { el.classList.add("is-ready"); }, 1800);
  ambient = setInterval(function () { if (el.classList.contains("is-formed") && !finishing) ambientWave(); }, 5200);
})();
