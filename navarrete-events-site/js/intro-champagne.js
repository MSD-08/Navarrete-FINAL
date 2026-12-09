/* INTRO 11 — CHAMPAGNE REVEAL (our own idea): golden champagne floods the screen, rising bubbles punch windows onto the live site, the cork pops and confetti bursts. Hands-off (~8s). */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i11"); if (!I) return;
  var A = window.NVAudio || {}, cv = I.$(".ch-canvas"), c = cv.getContext("2d"), flash = I.$(".ch-flash"), cheers = I.$(".ch-cheers");
  var W = 0, H = 0, dpr = 1, T0 = null, bub = [], conf = [], popped = false, spawnAcc = 0, drain = 0;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  size(); window.addEventListener("resize", size);
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  var big = W < 760 ? 0.62 : 1;
  function spawn(t) { bub.push({ x: Math.random() * W, y: H + 30, r0: (5 + Math.random() * 12) * big, gr: (40 + Math.random() * 80) * big, v: 70 + Math.random() * 150, ph: Math.random() * 6, y0: H + 30 }); }
  function pop() {
    popped = true; flash.classList.add("go"); cheers.classList.add("in"); if (A.pop) A.pop(); if (A.sparkle) A.sparkle(); if (A.chime) A.chime(1046.5, 0.1, 0.1);
    var cols = ["#f6e3a8", "#e3c06b", "#fff8e4", "#ffd3e0", "#d7b4ff", "#ffffff"], n = W < 760 ? 120 : 220;
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, sp = 300 + Math.random() * 900; conf.push({ x: W / 2, y: H * 0.95, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: 4 + Math.random() * 7, h: 2 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, col: cols[(Math.random() * cols.length) | 0], life: 3.4 + Math.random() * 1.6 }); }
  }
  if (A.pad) A.pad([196, 246.94, 293.66, 392], 2);
  I.at(400, function () { if (A.swell) A.swell(2.8, 0.1); });
  I.at(500, function () { if (A.fizz) A.fizz(5.5, 0.045); });
  I.at(6300, pop);
  I.at(7800, function () { cheers.classList.remove("in"); });
  I.at(8500, function () { I.leave(1000); });
  I.loop(function (dt, now) {
    if (T0 === null) T0 = now; var t = now - T0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H);
    var level = ease(t / 3.0), top = H * (1 - level) - 20; drain = popped ? Math.min(1, drain + dt / 1.1) : 0;
    var alpha = 1 - drain;
    if (alpha > 0 && level > 0) {
      c.save(); c.globalAlpha = alpha; var g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, "#f7e6ae"); g.addColorStop(0.5, "#e9c872"); g.addColorStop(1, "#bf8d33"); c.fillStyle = g;
      c.beginPath(); c.moveTo(0, H); c.lineTo(0, top); for (var x = 0; x <= W; x += 16) c.lineTo(x, top + Math.sin(x * 0.012 + t * 3) * 7 * (1 - level * 0.7) + Math.sin(x * 0.03 - t * 2) * 3); c.lineTo(W, H); c.closePath(); c.fill();
      /* foam */
      if (level < 0.995) { c.fillStyle = "rgba(255,252,240,.85)"; for (var f = 0; f < W; f += 14) { c.beginPath(); c.arc(f + Math.sin(t * 2 + f) * 3, top + Math.sin(f * 0.012 + t * 3) * 6 - 2, 6 + (f * 7 % 5), 0, 6.283); c.fill(); } }
      /* tiny background fizz */
      c.fillStyle = "rgba(255,248,220,.35)"; for (var q = 0; q < 40; q++) { var px = (q * 97.3 + t * 12) % W, py = H - ((q * 53 + t * (40 + q * 3)) % H); if (py > top) { c.beginPath(); c.arc(px, py, 1.2 + (q % 3), 0, 6.283); c.fill(); } }
      /* bubble windows */
      c.globalCompositeOperation = "destination-out";
      for (var i = 0; i < bub.length; i++) { var b = bub[i], r = b.r; var gg = c.createRadialGradient(b.x, b.y, r * 0.55, b.x, b.y, r); gg.addColorStop(0, "rgba(0,0,0,1)"); gg.addColorStop(1, "rgba(0,0,0,0.9)"); c.fillStyle = gg; c.beginPath(); c.arc(b.x, b.y, r, 0, 6.283); c.fill(); }
      c.globalCompositeOperation = "source-over";
      c.lineWidth = 1.6; for (var j = 0; j < bub.length; j++) { var bb = bub[j]; c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(bb.x, bb.y, bb.r, 0, 6.283); c.stroke(); c.strokeStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(bb.x, bb.y, bb.r * 0.78, 3.6, 4.5); c.stroke(); }
      c.restore();
    }
    /* bubbles */
    if (t > 1.1 && !popped) { spawnAcc += dt * (4 + t * 6); while (spawnAcc > 1) { spawnAcc--; if (bub.length < (W < 760 ? 46 : 80)) spawn(t); } }
    for (var k = bub.length - 1; k >= 0; k--) { var o = bub[k]; o.y -= o.v * dt; o.x += Math.sin(now * 1.5 + o.ph) * 18 * dt; var prog = Math.min(1, (o.y0 - o.y) / (o.y0 + 60)); o.r = o.r0 + (o.gr - o.r0) * prog * prog; if (o.y < -o.r - 10 || popped && drain > 0.98) bub.splice(k, 1); }
    /* confetti */
    for (var m = conf.length - 1; m >= 0; m--) { var p = conf[m]; p.life -= dt; if (p.life <= 0 || p.y > H + 40) { conf.splice(m, 1); continue; } p.vy += 900 * dt; p.vx *= 1 - 0.8 * dt; p.vy *= 1 - 0.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, p.life); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.3)) + 1); c.restore(); }
  });
})();
