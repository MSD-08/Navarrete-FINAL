/* INTRO 9 — MIDNIGHT ECLIPSE: velvet curtains with fabric physics part along a golden horizon line, revealing a candlelit longtable under Baja stars; "Catch… The… Essence." */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i9"); if (!I) return;
  var A = window.NVAudio || {}, el = I.el, N = 12, strips = [], sides = I.$$(".ec-side");
  sides.forEach(function (s, si) { for (var i = 0; i < N; i++) { var d = document.createElement("div"); d.className = "ec-strip"; s.appendChild(d); strips.push({ d: d, side: si ? 1 : -1, i: i, x: 0, v: 0, sk: 0, delay: (N - 1 - i) * 0.07 + Math.random() * 0.05, k: 5 + Math.random() * 3, c: 0.9 + Math.random() * 0.3 }); } });
  /* strip i=0 is outermost? flex order: left side first child is outermost-left; right side reversed → first child outermost-right. Inner strips (high i) should lead the opening. */
  var openAt = null, W = innerWidth, cv = I.$(".ec-stars"), cx = cv.getContext("2d"), stars = [], shoot = null, dpr = 1, cw = 0, ch = 0;
  function size() { W = innerWidth; dpr = Math.min(2, devicePixelRatio || 1); cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * dpr; cv.height = ch * dpr; }
  size(); window.addEventListener("resize", size);
  for (var s = 0; s < 150; s++) stars.push({ x: Math.random(), y: Math.random() * 0.62, r: Math.random() * 1.3 + 0.2, ph: Math.random() * 6, sp: 0.6 + Math.random() * 2 });
  if (A.pad) A.pad([73.42, 110, 146.83, 220, 293.66], 3);
  I.at(300, function () { if (A.rumble) A.rumble(2.2, 0.16); });
  I.at(1000, function () { el.classList.add("is-line"); if (A.chime) A.chime(659, 0.07); });
  I.at(2200, function () { openAt = performance.now(); el.classList.add("is-open"); if (A.rumble) A.rumble(3, 0.22); if (A.swell) A.swell(2.6, 0.09); });
  var w = el.querySelectorAll(".ec-words h2 span"), sub = el.querySelector(".ec-words small");
  I.at(5600, function () { w[0].classList.add("in"); if (A.chime) A.chime(784, 0.09); });
  I.at(6700, function () { w[1].classList.add("in"); if (A.chime) A.chime(988, 0.09); });
  I.at(7800, function () { w[2].classList.add("in"); if (A.chime) A.chime(1318, 0.1); if (A.sparkle) A.sparkle(); });
  I.at(8900, function () { if (sub) sub.classList.add("in"); });
  I.at(10200, function () { el.querySelector(".ec-words").classList.add("out"); });
  I.at(10900, function () { I.leave(1200); });
  I.at(4300, function () { shoot = { x: 0.2 + Math.random() * 0.3, y: 0.08 + Math.random() * 0.1, p: 0 }; });
  I.loop(function (dt, now) {
    /* curtain spring physics */
    var t = openAt ? (performance.now() - openAt) / 1000 : -1;
    for (var i = 0; i < strips.length; i++) {
      var s = strips[i], target = 0;
      if (t >= 0 && t > s.delay) target = (W / 2 + 40) * s.side; /* travel outward */
      var acc = (target - s.x) * s.k * 0.55 - s.v * 3.2; /* heavy: low stiffness, high damping */
      s.v += acc * dt * (t >= 0 ? 1 : 0); s.x += s.v * dt * 1.0;
      var targetSk = -s.v * 0.011 * s.side; s.sk += (targetSk - s.sk) * Math.min(1, dt * 6);
      var sway = t >= 0 ? Math.sin(now * 1.2 + s.i * 0.7) * 0.4 : Math.sin(now * 0.9 + s.i) * 0.25;
      s.d.style.transform = "translate3d(" + s.x.toFixed(1) + "px,0,0) skewX(" + (Math.max(-9, Math.min(9, s.sk)) + sway * s.side).toFixed(2) + "deg)";
    }
    /* stars */
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cw, ch);
    var vis = t >= -0.001 ? Math.min(1, Math.max(0, (t + 0.2) / 2)) : 0.0;
    for (var k = 0; k < stars.length; k++) { var q = stars[k], a = (0.35 + 0.65 * Math.abs(Math.sin(now * q.sp + q.ph))) * vis; cx.fillStyle = "rgba(255,246,225," + a.toFixed(3) + ")"; cx.beginPath(); cx.arc(q.x * cw, q.y * ch, q.r, 0, 6.283); cx.fill(); }
    if (shoot) { shoot.p += dt * 0.9; var sx = (shoot.x + shoot.p * 0.4) * cw, sy = (shoot.y + shoot.p * 0.22) * ch, g = cx.createLinearGradient(sx, sy, sx - 120, sy - 66); g.addColorStop(0, "rgba(255,248,225,.9)"); g.addColorStop(1, "rgba(255,248,225,0)"); cx.strokeStyle = g; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(sx - 120, sy - 66); cx.stroke(); if (shoot.p > 1) shoot = null; }
  });
})();
