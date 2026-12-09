/* INTRO 7 — CHANDELIER DROP: black screen, beam of light, a crystal chandelier descends spinning, the camera flies through the crystals, a lens-flare flash opens the site. Hands-off (~8s). */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i7"); if (!I) return;
  var A = window.NVAudio || {}, cv = I.$(".cd-canvas"), flash = I.$(".cd-flash"), streak = I.$(".cd-streak"), ctx = cv.getContext("2d");
  var W = 0, H = 0, dpr = 1, rm = Math.min(1, 0), T0 = null, cues = {};
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  size(); window.addEventListener("resize", size);
  /* chandelier model (world units) */
  var tiers = [[7, 70, 0], [11, 120, 70], [15, 175, 140], [19, 230, 210], [23, 290, 280]], pts = [];
  tiers.forEach(function (t, ti) { for (var i = 0; i < t[0]; i++) { var a = i / t[0] * Math.PI * 2 + ti * 0.4; for (var b = 0; b < 3; b++) pts.push({ a: a, r: t[1], y: t[2] + b * 34 + 20, len: 40 - b * 8, ph: Math.random() * 6.28, ti: ti }); } });
  var dust = []; for (var d = 0; d < 70; d++) dust.push({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() * 1.4, v: 0.01 + Math.random() * 0.03, ph: Math.random() * 6 });
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eo(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 4); }
  function cue(k, t, fn) { if (t >= k && !cues[k]) { cues[k] = 1; fn(); } }
  if (A.pad) A.pad([110, 164.81, 220, 277.18, 329.63], 3.2);
  I.at(7300, function () { I.$(".cd-streak").classList.add("go"); flash.classList.add("go"); if (A.boom) A.boom(0.45); if (A.sparkle) A.sparkle(); });
  I.at(8500, function () { I.leave(1300); });
  function star(x, y, r, a) {
    if (r < 2) return; var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,250,230," + a + ")"); g.addColorStop(1, "rgba(255,230,170,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.strokeStyle = "rgba(255,248,225," + a * 0.8 + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x + r * 1.6, y); ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x, y + r * 1.6); ctx.stroke();
  }
  I.loop(function (dt, now) {
    if (T0 === null) T0 = now; var t = now - T0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, F = Math.min(W * 1.25, H * 1.15);
    /* beam */
    var bA = ease((t - 0.7) / 1.4) * 0.75; var bw = Math.max(W * 0.06, 60), bb = Math.min(W * 0.34, H * 0.5);
    ctx.globalCompositeOperation = "lighter"; var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,238,200," + bA * 0.55 + ")"); g.addColorStop(0.7, "rgba(255,226,170," + bA * 0.14 + ")"); g.addColorStop(1, "rgba(255,226,170,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - bw * 0.4, 0); ctx.lineTo(cx + bw * 0.4, 0); ctx.lineTo(cx + bb, H); ctx.lineTo(cx - bb, H); ctx.closePath(); ctx.fill();
    for (var i = 0; i < dust.length; i++) { var p = dust[i]; p.y += p.v * dt; if (p.y > 1) p.y = 0; var sp = (p.y * bb) / (H || 1), x = cx + (p.x - 0.5) * (bw * 0.8 + bb * 2 * p.y), y = p.y * H, tw = 0.5 + 0.5 * Math.sin(now * 1.6 + p.ph);
      ctx.fillStyle = "rgba(255,240,205," + (bA * 0.7 * tw) + ")"; ctx.beginPath(); ctx.arc(x, y, p.s * (1 + p.y), 0, 6.283); ctx.fill(); }
    /* chandelier descent + camera pass */
    var dp = eo((t - 1.3) / 3.1), yOff = -1500 * (1 - dp), rot = 5 * (1 - dp) + 0.38 * t, camZ = -1350 + 1650 * ease((t - 4.1) / 2.5), camY = 150;
    if (t > 1.2) {
      var fz = function (x, y, z) { var dz = z - camZ; if (dz < 30) return null; var k = F / dz; return [cx + x * k, cy + (y - camY) * k, k]; };
      /* chain */
      var hub = fz(0, yOff - 20, 0); if (hub) { ctx.strokeStyle = "rgba(230,200,130,.55)"; ctx.lineWidth = Math.max(1, hub[2] * 3); ctx.beginPath(); ctx.moveTo(hub[0], 0); ctx.lineTo(hub[0], hub[1]); ctx.stroke(); }
      /* tier rings */
      tiers.forEach(function (tr) { ctx.strokeStyle = "rgba(235,205,135,.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); var ok = false; for (var a = 0; a <= 32; a++) { var an = a / 32 * 6.283, q = fz(Math.cos(an) * tr[1], yOff + tr[2], Math.sin(an) * tr[1]); if (!q) { ok = false; continue; } if (!ok) { ctx.moveTo(q[0], q[1]); ok = true; } else ctx.lineTo(q[0], q[1]); } ctx.stroke(); });
      /* crystals, far to near */
      var list = [];
      for (var j = 0; j < pts.length; j++) { var c = pts[j], an = c.a + rot * (1 + c.ti * 0.03), x = Math.cos(an) * c.r, z = Math.sin(an) * c.r, pr = fz(x, yOff + c.y, z); if (pr) list.push({ c: c, pr: pr, z: z, an: an }); }
      list.sort(function (a, b) { return b.pr[2] - a.pr[2] === 0 ? 0 : a.pr[2] - b.pr[2]; });
      for (var m = 0; m < list.length; m++) {
        var o = list[m], k = o.pr[2], len = o.c.len * 2.1 * k, w = len * 0.3, x0 = o.pr[0], y0 = o.pr[1], al = Math.min(1, 0.3 + (o.z + 300) / 600 * 0.45) * Math.min(1, k * 4) * 0.82;
        var gr = ctx.createLinearGradient(x0, y0, x0, y0 + len); gr.addColorStop(0, "rgba(255,252,238," + al + ")"); gr.addColorStop(0.55, "rgba(255,226,160," + al * 0.8 + ")"); gr.addColorStop(1, "rgba(200,160,80," + al * 0.5 + ")");
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0 + len * 0.35); ctx.lineTo(x0, y0 + len); ctx.lineTo(x0 - w, y0 + len * 0.35); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(255,245,215," + al * 0.35 + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0 - len * 0.7); ctx.lineTo(x0, y0); ctx.stroke();
        var gl = Math.pow(Math.max(0, Math.sin(now * 1.3 + o.c.ph + o.an * 2)), 14); ctx.globalCompositeOperation = "lighter"; if (gl > 0.08) star(x0, y0 + len * 0.4, (28 + len * 0.7) * gl, gl * al);
      }
      /* central glow */
      var hg = fz(0, yOff + 140, 0); if (hg) { var rr = Math.max(40, 360 * hg[2]), gg = ctx.createRadialGradient(hg[0], hg[1], 0, hg[0], hg[1], rr); gg.addColorStop(0, "rgba(255,236,190,.18)"); gg.addColorStop(1, "rgba(255,220,150,0)"); ctx.fillStyle = gg; ctx.fillRect(hg[0] - rr, hg[1] - rr, rr * 2, rr * 2); }
    }
    /* whitening as camera passes through */
    var wh = ease((t - 5.6) / 1.7) * 0.95; if (wh > 0) { ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(255,244,214," + wh + ")"; ctx.fillRect(0, 0, W, H); }
    cue(1.4, t, function () { if (A.chime) A.chime(880, 0.07); });
    cue(2.2, t, function () { if (A.chime) A.chime(1318, 0.06); });
    cue(3.0, t, function () { if (A.chime) A.chime(1760, 0.05); });
    cue(3.9, t, function () { if (A.whoosh) A.whoosh(200, 2500, 2.6, 0.12); });
    cue(5.0, t, function () { if (A.sparkle) A.sparkle(); });
    cue(6.0, t, function () { if (A.swell) A.swell(1.4, 0.12); });
  });
})();
