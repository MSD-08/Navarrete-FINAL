/* INTRO 6 — SEALED INVITATION: tap the wax seal; the flap opens, the card rises, then the card opens into the site. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i6";
  var env = el.querySelector(".iv-env"), seal = el.querySelector(".iv-seal"), card = el.querySelector(".iv-card"), started = false, done = false;
  // floating gold dust
  var dust = el.querySelector(".iv-dust");
  for (var i = 0; i < 26; i++) { var d = document.createElement("i"); d.style.cssText = "--x:" + (Math.random() * 100) + "%;--s:" + (3 + Math.random() * 6).toFixed(1) + "px;--d:" + (9 + Math.random() * 9).toFixed(1) + "s;--dl:-" + (Math.random() * 14).toFixed(1) + "s;--dx:" + ((Math.random() - 0.5) * 120).toFixed(0) + "px"; dust.appendChild(d); }
  // gentle tilt that follows the pointer
  el.addEventListener("pointermove", function (e) { if (started) return; var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; env.style.setProperty("--ty", (nx * 12).toFixed(2) + "deg"); env.style.setProperty("--tx", (-ny * 9).toFixed(2) + "deg"); });
  function crumbs() {
    for (var i = 0; i < 16; i++) {
      var c = document.createElement("i"); c.className = "iv-crumb"; env.appendChild(c);
      var a = Math.random() * 6.28, dist = 60 + Math.random() * 120, dx = Math.cos(a) * dist, dy = Math.sin(a) * dist + 40;
      c.animate([{ transform: "translateZ(22px) translate(-50%,-50%)", opacity: 1 }, { transform: "translateZ(22px) translate(" + dx + "px," + dy + "px) scale(.3)", opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = function () { this.effect.target.remove(); };
    }
  }
  function open() {
    if (started) return; started = true; env.style.setProperty("--tx", "0deg"); env.style.setProperty("--ty", "0deg"); try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    el.classList.add("s-open"); crumbs();
    setTimeout(function () { el.classList.add("s-flap"); }, 350);
    setTimeout(function () { el.classList.add("s-flapback"); }, 1450);
    setTimeout(function () { el.classList.add("s-out"); }, 1600);
    setTimeout(function () { el.classList.add("s-grow"); el.classList.add("is-ready"); }, 2900);
  }
  function enter() {
    if (done || !started) return; done = true;
    var gs = parseFloat(card.style.getPropertyValue("--gs")) || 1.4, r = card.getBoundingClientRect(), cw = r.width / gs, ch = r.height / gs;   // un-scaled size
    card.style.setProperty("--es", (Math.max(innerWidth / cw, innerHeight / ch) * 1.08).toFixed(2));
    el.classList.add("s-expand");
    setTimeout(function () { el.classList.add("is-leaving"); }, 700); setTimeout(finish, 1700);
  }
  function finish() { root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }
  function sizeGrow() { var r = env.getBoundingClientRect(); var g = Math.min(1.5, (innerWidth * 0.9) / (r.width * 0.88), (innerHeight * 0.8) / (r.height * 0.9)); card.style.setProperty("--gs", Math.max(1.05, g).toFixed(2)); }
  sizeGrow(); window.addEventListener("resize", sizeGrow);
  seal.addEventListener("click", open);
  el.querySelector(".iv-scene").addEventListener("click", function (e) { if (!started && e.target.closest(".iv-env")) open(); });
  el.querySelector(".i-skip").addEventListener("click", function () { if (!started) open(); setTimeout(enter, started ? 0 : 3200); });
  el.querySelector(".iv-card .i-enter").addEventListener("click", function (e) { e.stopPropagation(); enter(); });
  card.addEventListener("click", function () { if (el.classList.contains("s-grow")) enter(); });
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { if (!started) open(); else enter(); } if (e.key === "Escape") { if (!started) open(); setTimeout(enter, started ? 0 : 3200); } });
  el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  if (window.NavarreteApplyLang) window.NavarreteApplyLang();
})();
