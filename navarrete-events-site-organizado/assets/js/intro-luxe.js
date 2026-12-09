/* INTRO 12 — MAISON: quiet, automatic, silent. Hairline frame draws, the wordmark settles, a single line opens onto the hero. (~7s) */
(function () {
  "use strict";
  var I = window.NVIntro && window.NVIntro("nv_i12"); if (!I) return;
  var el = I.el, add = function (c) { return function () { el.classList.add(c); }; };
  I.at(120, add("is-frame")); I.at(650, add("is-word")); I.at(2700, add("is-tag"));
  I.at(4000, add("is-out")); I.at(4300, add("is-line")); I.at(5000, add("is-open"));
  I.at(7000, function () { I.leave(1000); });
})();
