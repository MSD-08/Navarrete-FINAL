/* INTRO 4 — CURTAIN: drag (or tap) to part the velvet curtains; the live site appears behind them. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i4";
  var L = el.querySelector(".ct-panel.l"), Rr = el.querySelector(".ct-panel.r"), back = el.querySelector(".ct-back"), beam = el.querySelector(".ct-beam"), center = el.querySelector(".ct-center");
  var p = 0, target = 0, drag = null, moved = 0, last = 0, raf = 0, conf = false, leaving = false;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function apply() {
    var s = 1 - 0.58 * p, e = p * p * (3 - 2 * p);
    L.style.transform = "scaleX(" + s.toFixed(3) + ")"; Rr.style.transform = "scaleX(" + s.toFixed(3) + ")";
    back.style.opacity = clamp(1 - p * 1.7, 0, 1); beam.style.opacity = clamp(p * 1.4, 0, 1) * (1 - clamp((p - 0.85) * 6, 0, 1));
    center.style.opacity = clamp(1 - p * 2.4, 0, 1); center.style.transform = "translate(-50%,-50%) scale(" + (1 + e * 0.12) + ")";
  }
  function confetti() {
    var cols = ["#e3cfa3", "#b99a5b", "#f4efe4", "#ff9ec2", "#d8b4ff"], n = innerWidth < 760 ? 46 : 90;
    for (var i = 0; i < n; i++) {
      var c = document.createElement("i"); c.className = "ct-conf";
      c.style.cssText = "--x:" + (Math.random() * 100) + "%;--s:" + (5 + Math.random() * 7).toFixed(1) + "px;--c:" + cols[(Math.random() * cols.length) | 0] + ";--d:" + (2.4 + Math.random() * 2.2).toFixed(2) + "s;--dl:" + (Math.random() * 0.7).toFixed(2) + "s;--dx:" + ((Math.random() - 0.5) * 160).toFixed(0) + "px;--r:" + ((Math.random() - 0.5) * 900).toFixed(0) + "deg";
      el.appendChild(c); setTimeout(function (x) { return function () { x.remove(); }; }(c), 5600);
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (!drag) { var rate = target === 1 ? 2.8 : 4; p += (target - p) * Math.min(1, dt * rate); if (target === 1 && 1 - p < 0.004) p = 1; if (target === 0 && p < 0.003) p = 0; }
    apply();
    if (p > 0.3 && !conf) { conf = true; confetti(); }
    if (p >= 1 && !leaving) { leaving = true; try { sessionStorage.setItem(KEY, "1"); } catch (e) {} setTimeout(function () { el.classList.add("is-leaving"); }, 350); setTimeout(finish, 1500); }
  }
  function finish() { cancelAnimationFrame(raf); root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }
  function openNow() { target = 1; }
  el.addEventListener("pointerdown", function (e) { if (e.target.closest(".i-skip,.i-enter")) return; drag = { x: e.clientX, p0: p }; moved = 0; });
  el.addEventListener("pointermove", function (e) { if (!drag) return; var dx = Math.abs(e.clientX - drag.x); moved = Math.max(moved, dx); p = clamp(drag.p0 + dx / (innerWidth * 0.36), 0, 1); target = p; });
  function up() { if (!drag) return; var wasTap = moved < 8; drag = null; if (wasTap || p > 0.22) target = 1; else target = 0; }
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", function (e) { e.preventDefault(); if (Math.abs(e.deltaY) + Math.abs(e.deltaX) > 4) target = 1; }, { passive: false });
  el.querySelector(".i-skip").addEventListener("click", openNow); el.querySelector(".i-enter").addEventListener("click", openNow);
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === "Escape" || e.key === " " || e.key === "ArrowRight" || e.key === "ArrowLeft") openNow(); });
  apply(); if (window.NavarreteApplyLang) window.NavarreteApplyLang();
  raf = requestAnimationFrame(frame);
})();
