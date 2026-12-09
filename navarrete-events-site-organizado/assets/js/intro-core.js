/* NVIntro — shared plumbing for the cinematic intros (skip, sound button, timeline, finish). */
(function () {
  "use strict";
  window.NVIntro = function (defKey) {
    var root = document.documentElement, el = document.getElementById("intro3d");
    if (!el) return null;
    if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return null; }
    var KEY = el.getAttribute("data-key") || defKey, timers = [], done = false, raf = 0, api = {};
    api.el = el; api.$ = function (s) { return el.querySelector(s); }; api.$$ = function (s) { return [].slice.call(el.querySelectorAll(s)); };
    api.at = function (ms, fn) { timers.push(setTimeout(function () { if (!done) fn(); }, ms)); };
    api.loop = function (fn) { var last = 0; (function f(t) { if (done) return; raf = requestAnimationFrame(f); var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; fn(dt, t / 1000); })(0); };
    api.leave = function (fadeMs) {
      if (done) return; done = true; try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      timers.forEach(clearTimeout); if (window.NVAudio) window.NVAudio.stopPad(1.2);
      el.classList.add("is-leaving"); setTimeout(api.finish, fadeMs || 900);
    };
    api.finish = function () { done = true; cancelAnimationFrame(raf); if (api.onEnd) try { api.onEnd(); } catch (e) {} root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); };
    api.alive = function () { return !done; };
    var skip = el.querySelector(".i-skip"); if (skip) skip.addEventListener("click", function () { api.leave(500); });
    var snd = el.querySelector(".i-sound"); if (snd) snd.addEventListener("click", function (e) { e.stopPropagation(); if (window.NVAudio) window.NVAudio.toggle(); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") api.leave(500); });
    el.addEventListener("dragstart", function (e) { e.preventDefault(); });
    el.addEventListener("wheel", function (e) { e.preventDefault(); }, { passive: false });
    /* hide the "tap for sound" hint once sound is on */
    if (window.NVAudio) api.at(300, function check() { if (window.NVAudio.isOn()) el.classList.add("snd-on"); else api.at(400, check); });
    if (window.NavarreteApplyLang) window.NavarreteApplyLang();
    return api;
  };
})();
