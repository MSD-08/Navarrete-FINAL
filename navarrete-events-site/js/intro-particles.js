/* INTRO 2 — PARTICLES: thousands of lights assemble the logo, scatter from your cursor, then burst open. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i2";
  var cv = el.querySelector(".pt-canvas"), ctx = cv.getContext("2d");
  var W = 0, H = 0, dpr = 1, P = [], mouse = { x: -9999, y: -9999, on: false }, t0 = 0, last = 0, raf = 0, phase = "gather", burstT = 0, formed = false;
  var COLS = [[227, 207, 163], [244, 239, 228], [255, 143, 184], [190, 160, 255]];

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function formation() {
    var mob = W < 760, c = document.createElement("canvas"); c.width = W; c.height = H; var g = c.getContext("2d");
    var cx = W / 2, cy = H * (mob ? 0.43 : 0.45), fs = Math.min(W * (mob ? 0.112 : 0.085), 120), r = fs * 0.95;
    g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    // monogram: two linked rings + N
    g.lineWidth = Math.max(3, fs * 0.09);
    g.beginPath(); g.arc(cx - r * 0.6, cy - fs * 1.45, r, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx + r * 0.6, cy - fs * 1.45, r, 0, Math.PI * 2); g.stroke();
    g.font = "300 " + (fs * 1.35) + "px Fraunces, Georgia, serif"; g.fillText("N", cx, cy - fs * 1.4);
    // wordmark
    try { g.letterSpacing = (fs * 0.22) + "px"; } catch (e) {}
    g.font = "300 " + fs + "px Fraunces, Georgia, serif"; g.fillText("NAVARRETE", cx, cy + fs * 0.35);
    try { g.letterSpacing = (fs * 0.16) + "px"; } catch (e) {}
    g.font = "400 " + (fs * 0.27) + "px Archivo, Arial, sans-serif"; g.fillText("WEDDING & EVENT PLANNER", cx, cy + fs * 1.2);
    var d = g.getImageData(0, 0, W, H).data, pts = [], step = mob ? 2 : 2;
    for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) { if (d[(y * W + x) * 4 + 3] > 140) pts.push(x, y); }
    return pts;
  }
  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pts = formation(), n = pts.length / 2, count = Math.min(W < 760 ? 3800 : 9500, Math.max(n, 800));
    var old = P; P = [];
    for (var i = 0; i < count; i++) {
      var k = ((Math.random() * n) | 0) * 2, o = old[i];
      var col = COLS[(Math.random() * COLS.length) | 0];
      P.push({ x: o ? o.x : rnd(0, W), y: o ? o.y : rnd(0, H), vx: o ? o.vx : rnd(-1, 1), vy: o ? o.vy : rnd(-1, 1), tx: pts[k], ty: pts[k + 1], s: rnd(1.1, 2.3), c: col, a: rnd(0.55, 1), ph: rnd(0, 6.28) });
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t; if (!t0) t0 = t;
    var el_ = (t - t0) / 1000, k = dt * 60;
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(8,6,10,0.28)"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    var cx = W / 2, cy = H / 2, R2 = (W < 760 ? 70 : 110), burst = phase === "burst"; R2 *= R2;
    if (burst) { burstT += dt; if (burstT > 0.6) el.classList.add("is-leaving"); if (burstT > 1.5) { finish(); return; } }
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (burst) { p.vx *= 1.012; p.vy *= 1.012; p.x += p.vx * k; p.y += p.vy * k; }
      else {
        if (el_ < 1.1) { // swirl phase
          var ax = p.x - cx, ay = p.y - cy; p.vx += (-ay * 0.00045 - ax * 0.00002) * k; p.vy += (ax * 0.00045 - ay * 0.00002) * k;
        } else {
          var jx = Math.sin(el_ * 1.3 + p.ph) * 0.7, jy = Math.cos(el_ * 1.1 + p.ph) * 0.7;
          p.vx += ((p.tx + jx - p.x) * 0.012) * k; p.vy += ((p.ty + jy - p.y) * 0.012) * k;
        }
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (mouse.on && d2 < R2) { var f = (1 - d2 / R2) * 4.2; var d = Math.sqrt(d2) || 1; p.vx += dx / d * f * k; p.vy += dy / d * f * k; }
        p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * k; p.y += p.vy * k;
      }
      ctx.fillStyle = "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + (burst ? p.a * Math.max(0, 1 - burstT / 1.4) : p.a) + ")";
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    if (!formed && el_ > 3.4) { formed = true; el.classList.add("is-formed"); el.classList.add("is-ready"); }
  }
  function enter() {
    if (phase === "burst") return; phase = "burst"; try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    var cx = W / 2, cy = H / 2;
    P.forEach(function (p) { var dx = p.x - cx, dy = p.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, sp = rnd(6, 26); p.vx = dx / d * sp + rnd(-3, 3); p.vy = dy / d * sp + rnd(-3, 3); });
  }
  function finish() { cancelAnimationFrame(raf); root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }
  function pos(e) { var t = e.touches ? e.touches[0] : e; mouse.x = t.clientX; mouse.y = t.clientY; mouse.on = true; }
  el.addEventListener("pointermove", pos); el.addEventListener("pointerdown", pos);
  el.addEventListener("pointerleave", function () { mouse.on = false; }); el.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") mouse.on = false; });
  el.querySelector(".i-skip").addEventListener("click", enter); el.querySelector(".i-enter").addEventListener("click", enter);
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === "Escape") enter(); });
  el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { build(); raf = requestAnimationFrame(frame); });
  if (window.NavarreteApplyLang) window.NavarreteApplyLang();
})();
