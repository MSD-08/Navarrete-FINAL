/* INTRO 10 — MACRO LENS: four extreme close-ups rack-focus past (velvet, crystal, petals, flame), then the camera pulls back to reveal the finished event. Hands-off (~11s). */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i10"); if (!I) return;
  var A = window.NVAudio || {}, el = I.el, shots = I.$$(".mc-shot:not(.final)"), fin = I.$(".mc-shot.final"), lab = I.$(".mc-label"), title = I.$(".mc-title"), STEP = 1750;
  var notes = [[523.25, 0.05], [1046.5, 0.05], [1318.5, 0.05], [784, 0.05]];
  if (A.pad) A.pad([130.81, 196, 261.63, 329.63], 2.5);
  shots.forEach(function (s, i) {
    I.at(300 + i * STEP, function () {
      s.classList.add("run"); var key = s.getAttribute("data-cap"), n = String(i + 1).padStart(2, "0");
      lab.classList.remove("in"); setTimeout(function () { lab.innerHTML = "<em>" + n + " / 04</em><span data-i18n=\"" + key + "\"></span>"; if (window.NavarreteApplyLang) window.NavarreteApplyLang(); lab.classList.add("in"); }, 250);
      if (A.chime) A.chime(notes[i][0], 0.08); if (A.whoosh && i) A.whoosh(500, 1800, 0.8, 0.06);
    });
  });
  var tPull = 300 + shots.length * STEP + 100;
  I.at(tPull - 400, function () { lab.classList.remove("in"); fin.classList.add("show"); if (A.swell) A.swell(2.6, 0.1); });
  I.at(tPull, function () { fin.classList.add("pull"); el.classList.add("is-pulled"); if (A.whoosh) A.whoosh(150, 3200, 3.2, 0.13); });
  I.at(tPull + 3300, function () { title.classList.add("in"); if (A.sparkle) A.sparkle(); if (A.chime) A.chime(1046.5, 0.08); });
  I.at(tPull + 5600, function () { I.leave(1200); });
})();
