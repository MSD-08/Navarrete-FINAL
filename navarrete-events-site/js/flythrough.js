/* NAVARRETE EVENTS — 3D FLY-THROUGH ENTRANCE
   Photos float in real 3D space; scroll / swipe / keys (or just wait) to fly
   through them, the words approach you, and the logo opens the site.
   Dependency-free: CSS 3D transforms driven by one requestAnimationFrame loop. */
(function () {
  "use strict";
  var root = document.documentElement;
  var el = document.getElementById("fly");
  if (!el) return;
  if (!root.classList.contains("has-fly")) { el.parentNode.removeChild(el); return; }

  var rig = el.querySelector(".fly-rig");
  var world = el.querySelector(".fly-world");
  var bar = el.querySelector(".fly-bar i");
  var items = [];
  var totalDepth = 1;
  var p = 0, tp = 0, boost = 0;
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  var lastInput = 0, last = 0, started = false, leaving = false, leaveT = 0, atEnd = false, raf = 0, endTimer = 0, moved = false;
  var DRIFT = 0.058;           // progress per second when the visitor is just watching
  var FAR = 3800;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }

  /* ------------------------------------------------ build the 3D scene */
  var TEXTS = [
    ["entrance.line1", "HAY MOMENTOS"],
    ["entrance.line2", "QUE NO SE PUEDEN REPETIR."],
    ["entrance.line3", "SOLO SE PUEDEN VIVIR."],
    ["entrance.line4", "CATCH THE ESSENCE"]
  ];
  // slot layout along the z axis: L / R = photo pair, T# = word plane
  var SLOTS = ["logo", "LR", "LR", "T0", "LR", "LR", "T1", "LR", "LR", "T2", "LR", "LR", "T3", "end"];

  function build() {
    var vw = window.innerWidth, vh = window.innerHeight, mob = vw < 760;
    var cw = mob ? Math.min(vw * 0.52, 240) : Math.min(Math.max(vw * 0.2, 190), 360);
    var ch = cw * 4 / 3;
    var gap = mob ? 340 : 360;
    world.innerHTML = ""; items = [];
    var img = 0;
    SLOTS.forEach(function (s, i) {
      var z = -i * gap - 160;
      if (s === "logo" || s === "end") {
        var d = document.createElement("div"); d.className = "fly-logo";
        d.innerHTML = '<img src="img/brand/logo.png" alt="">';
        d.style.transform = "translate3d(-50%,-50%," + z + "px)";
        world.appendChild(d); items.push({ el: d, z: z, kind: s });
      } else if (s.charAt(0) === "T") {
        var n = +s.charAt(1); var t = document.createElement("div"); t.className = "fly-text";
        var inner = n === 3 ? '<p><em data-i18n="' + TEXTS[n][0] + '">' + TEXTS[n][1] + "</em></p>" : '<p data-i18n="' + TEXTS[n][0] + '">' + TEXTS[n][1] + "</p>";
        t.innerHTML = inner; t.style.transform = "translate3d(-50%,-50%," + z + "px)";
        world.appendChild(t); items.push({ el: t, z: z, kind: "text" });
      } else {
        for (var side = 0; side < 3; side++) {
          img++;
          var sgn = side === 0 ? -1 : (side === 1 ? 1 : (i % 2 ? -1 : 1));
          var far = side === 2;
          var lane = far ? (mob ? 0.34 : 0.5) + rnd(img + 3) * 0.12 : (mob ? 0.2 + rnd(img + 3) * 0.14 : 0.27 + rnd(img + 3) * 0.17);
          var x = sgn * vw * lane;
          var y = (rnd(img + 11) - 0.5) * vh * (mob ? 0.52 : 0.4);
          var zz = z - (side === 1 ? gap * 0.5 : side === 2 ? gap * 0.28 : 0) - rnd(img) * 90;
          var ry = -sgn * (mob ? 16 : 22) * (0.6 + rnd(img + 5) * 0.6);
          var rz = (rnd(img + 7) - 0.5) * 5;
          var c = document.createElement("figure");
          c.className = "fly-card";
          c.style.cssText = "width:" + cw + "px;height:" + ch + "px;margin:" + (-ch / 2) + "px 0 0 " + (-cw / 2) + "px;transform:translate3d(" + x + "px," + y + "px," + zz + "px) rotateY(" + ry + "deg) rotateZ(" + rz + "deg)";
          var num = (img < 10 ? "0" : "") + img;
          c.innerHTML = '<span class="in" style="--d:-' + (rnd(img + 2) * 7).toFixed(2) + 's"><img src="img/fly/f' + (("0" + (((img - 1) % 16) + 1)).slice(-2)) + '.jpg" alt="" decoding="async"></span><figcaption>' + num + "</figcaption>";
          world.appendChild(c); items.push({ el: c, z: zz, kind: "card" });
        }
      }
    });
    var lastZ = -(SLOTS.length - 1) * gap - 160;
    totalDepth = -lastZ - 140;
    // dust: tiny dots give strong depth cues while moving
    for (var k = 0; k < (mob ? 46 : 80); k++) {
      var dot = document.createElement("i"); dot.className = "fly-dot";
      var dx = (rnd(k + 100) - 0.5) * vw * 1.5, dy = (rnd(k + 200) - 0.5) * vh * 1.4, dz = -rnd(k + 300) * (totalDepth + 600) + 200;
      dot.style.transform = "translate3d(" + dx + "px," + dy + "px," + dz + "px)";
      dot.style.opacity = (0.25 + rnd(k + 400) * 0.5).toFixed(2);
      world.appendChild(dot); items.push({ el: dot, z: dz, kind: "dot" });
    }
    if (window.NavarreteApplyLang) window.NavarreteApplyLang();
  }

  /* ------------------------------------------------ per-frame update */
  function visibility(it, cam) {
    var rel = it.z + cam, o = 1;
    if (it.kind === "dot") { return rel > 500 ? 0 : 1; }
    // far fade-in
    o = clamp((rel + FAR) / (FAR * 0.45), 0, 1);
    if (it.kind === "card") o *= clamp(1 - (rel - 120) / 480, 0, 1);
    else if (it.kind === "text") o *= clamp(1 - (rel - 40) / 380, 0, 1);
    else if (it.kind === "logo") o *= clamp(1 - (rel - 260) / 520, 0, 1);
    else if (it.kind === "end") o *= clamp(1 - (rel - 260) / 520, 0, 1);
    return o;
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (!started) return;
    if (!lastInput || lastInput < 1) lastInput = t;
    if (!leaving) {
      if (t - lastInput > 1400 && tp < 1) tp = Math.min(1, tp + dt * DRIFT);
      p += (tp - p) * Math.min(1, dt * 4.6);
    } else {
      leaveT += dt;
      var u = clamp(leaveT / 0.95, 0, 1);
      boost = u * u * u * 2600;
      if (u > 0.42) el.classList.add("is-leaving");
      if (u >= 1) { finish(); return; }
    }
    var cam = p * totalDepth + boost;
    mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
    var sway = Math.sin(t / 2600) * 0.35;
    rig.style.transform = "rotateX(" + (-my * 3.2) + "deg) rotateY(" + ((mx + sway * (window.matchMedia("(hover:none)").matches ? 1 : 0.3)) * 5) + "deg)";
    world.style.transform = "translate3d(" + (-mx * 34) + "px," + (my * 22) + "px," + cam + "px)";
    for (var i = 0; i < items.length; i++) {
      var it = items[i], o = visibility(it, cam);
      var vis = o > 0.01;
      if (it.v !== vis) { it.el.style.visibility = vis ? "visible" : "hidden"; it.v = vis; }
      if (vis && it.kind !== "dot") { var r = Math.round(o * 100) / 100; if (it.o !== r) { it.el.style.opacity = r; it.o = r; } }
    }
    el.style.setProperty("--hue", (28 + p * 300).toFixed(1));
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (!atEnd && p > 0.985 && tp >= 0.999) {
      atEnd = true; el.classList.add("at-end");
      endTimer = setTimeout(function () { leave(false); }, 2600);
    } else if (atEnd && p < 0.96) {
      atEnd = false; el.classList.remove("at-end"); clearTimeout(endTimer);
    }
  }

  /* ------------------------------------------------ leaving */
  function leave(fast) {
    if (leaving) return;
    leaving = true; leaveT = fast ? 0.5 : 0; clearTimeout(endTimer);
    try { sessionStorage.setItem("nv_fly", "1"); } catch (e) {}
  }
  function finish() {
    cancelAnimationFrame(raf);
    root.classList.remove("has-fly"); root.classList.add("fly-done");
    window.removeEventListener("wheel", onWheel); window.removeEventListener("keydown", onKey);
    if (el.parentNode) el.parentNode.removeChild(el);
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------ input */
  function bump(d) {
    if (leaving) return;
    if (d > 0 && tp >= 0.999 && atEnd) { leave(false); return; }
    tp = clamp(tp + d, 0, 1); lastInput = performance.now();
    if (!moved) { moved = true; el.classList.add("has-moved"); }
  }
  function onWheel(e) {
    e.preventDefault();
    var d = e.deltaY; if (e.deltaMode === 1) d *= 16;
    bump(clamp(d, -240, 240) * 0.00085);
  }
  var ty = null;
  el.addEventListener("touchstart", function (e) { ty = e.touches[0].clientY; tmx = (e.touches[0].clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
  el.addEventListener("touchmove", function (e) {
    var y = e.touches[0].clientY; if (ty !== null) bump((ty - y) * 0.0048); ty = y;
    tmx = (e.touches[0].clientX / window.innerWidth - 0.5) * 2; tmy = (y / window.innerHeight - 0.5) * 2;
    e.preventDefault();
  }, { passive: false });
  el.addEventListener("touchend", function () { ty = null; tmx = 0; tmy = 0; }, { passive: true });
  el.addEventListener("mousemove", function (e) { tmx = (e.clientX / window.innerWidth - 0.5) * 2; tmy = (e.clientY / window.innerHeight - 0.5) * 2; });
  function onKey(e) {
    var k = e.key;
    if (k === "ArrowDown" || k === "PageDown" || k === " " || k === "ArrowRight") { e.preventDefault(); bump(0.08); }
    else if (k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft") { e.preventDefault(); bump(-0.08); }
    else if (k === "End") { tp = 1; lastInput = performance.now(); }
    else if (k === "Home") { tp = 0; }
    else if (k === "Enter" && atEnd) { leave(false); }
    else if (k === "Escape") { leave(true); }
  }
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  el.querySelector(".fly-skip").addEventListener("click", function () { leave(true); });
  el.querySelector(".fly-enter").addEventListener("click", function () { leave(false); });
  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });

  /* ------------------------------------------------ start once the first photos are ready */
  build();
  var firstImgs = Array.prototype.slice.call(el.querySelectorAll(".fly-card img")).slice(0, 6);
  var go = function () {
    if (started) return; started = true; lastInput = performance.now() + 1300;
    el.classList.add("is-ready");
  };
  var pending = firstImgs.length;
  firstImgs.forEach(function (im) {
    if (im.complete) { if (--pending === 0) go(); } else { im.addEventListener("load", function () { if (--pending === 0) go(); }); im.addEventListener("error", function () { if (--pending === 0) go(); }); }
  });
  setTimeout(go, 2200);
  raf = requestAnimationFrame(frame);
})();
