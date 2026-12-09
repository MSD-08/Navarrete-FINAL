/* INTRO 8 — REWIND TO REALITY: 2s celebration clip → tape rewind (glitch, scanlines, sound) → shrinks to a golden spark → blooms into the cream homepage. Hands-off (~6.5s). */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i8"); if (!I) return;
  var A = window.NVAudio || {}, wrap = I.$(".rw-wrap"), fwd = I.$("video.fwd"), rev = I.$("video.rev"), spark = I.$(".rw-spark"), flash = I.$(".rw-flash"), tc = I.$(".rw-osd b"), lab = I.$(".rw-osd span.lab");
  function play(v, rate) { try { v.muted = true; v.playbackRate = rate || 1; v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function fmt(s) { s = Math.max(0, s); var m = Math.floor(s / 60), x = s - m * 60; return "00:" + (x < 10 ? "0" : "") + x.toFixed(2); }
  var phase = "fwd", t0 = performance.now();
  try { rev.load(); } catch (e) {}
  play(fwd, 1);
  if (A.pad) A.pad([98, 146.83, 196, 246.94], 2.5);
  if (A.boom) I.at(120, function () { A.boom(0.3); });
  /* timeline */
  I.at(2400, function () { phase = "rev"; t0 = performance.now(); wrap.classList.add("is-rev"); if (lab) lab.textContent = "◀◀ REW"; play(rev, 2.4); if (A.tape) A.tape(1.1); if (A.stopPad) A.stopPad(0.8); });
  I.at(3500, function () { phase = "shrink"; wrap.classList.add("is-shrunk"); if (A.whoosh) A.whoosh(3000, 200, 0.9, 0.14); });
  I.at(4100, function () { spark.classList.add("on"); if (A.chime) A.chime(1568, 0.1); });
  I.at(4900, function () { spark.classList.remove("on"); spark.classList.add("bloom"); flash.classList.add("go"); if (A.swell) A.swell(0.9, 0.1); if (A.sparkle) A.sparkle(); });
  I.at(5900, function () { I.leave(1000); });
  /* glitch jitter + timecode */
  I.loop(function (dt, now) {
    var el = (performance.now() - t0) / 1000;
    if (phase === "fwd") { tc.textContent = fmt(el); }
    else if (phase === "rev") { tc.textContent = fmt(2.4 - el * 2.4); var j = (Math.random() - 0.5) * 14; wrap.style.transform = "translate3d(" + j + "px," + ((Math.random() - 0.5) * 3) + "px,0)"; }
    else if (phase === "shrink") { wrap.style.transform = ""; }
  });
})();
