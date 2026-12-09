/* INTRO 5 — FOGGED GLASS: wipe the mist with your finger/cursor to reveal the celebration behind it. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i5";
  var cv = el.querySelector(".gl-fog"), ctx = cv.getContext("2d"), cur = el.querySelector(".gl-cursor"), slides = [];
  var W = 0, H = 0, dpr = 1, GX = 26, GY = 15, cells = [], cleared = 0, last = null, interacted = false, entered = false, brush = 70, si = 0;
  var mob = innerWidth < 760;
  var LAND = ["img/reveal/allisson-after.jpg", "img/gala/garden-reception-wide.jpg", "img/reveal/hero-reel-poster.jpg", "img/hero/monogram-floral-stage-24.jpg"];
  var PORT = ["img/fly/f04.jpg", "img/fly/f03.jpg", "img/fly/f05.jpg", "img/fly/f08.jpg"];
  var IMG = mob ? PORT : LAND;
  var lang = "es"; try { lang = localStorage.getItem("navarrete_lang") || "es"; } catch (e) {}
  var DICT = (typeof NAVARRETE_I18N !== "undefined" && (NAVARRETE_I18N[lang] || NAVARRETE_I18N.es)) || {};
  var HINT = DICT["ed.i5.fog"] || "pasa el dedo por el cristal";

  var sc = el.querySelector(".gl-scene");
  IMG.forEach(function (u, i) { var d = document.createElement("div"); d.className = "gl-slide" + (i === 0 ? " on" : ""); d.style.backgroundImage = "url(" + u + ")"; sc.appendChild(d); slides.push(d); });
  setInterval(function () { if (entered) return; slides[si].classList.remove("on"); si = (si + 1) % slides.length; slides[si].classList.add("on"); }, 3800);

  function paintFog() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; mob = W < 760; brush = mob ? 52 : 74;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over";
    function frost() {
      ctx.fillStyle = "rgba(240,235,227,.62)"; ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 520; i++) { ctx.beginPath(); ctx.fillStyle = "rgba(255,255,255," + (0.04 + Math.random() * 0.1) + ")"; ctx.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 5, 0, 7); ctx.fill(); }
      for (var j = 0; j < 40; j++) { var x = Math.random() * W, y = Math.random() * H, r = 3 + Math.random() * 7; var g = ctx.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      ctx.fillStyle = "rgba(60,52,44,.78)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "italic 300 " + (mob ? 25 : 38) + "px Fraunces, Georgia, serif"; ctx.fillText(HINT, W / 2, H * 0.47);
      ctx.font = "500 " + (mob ? 9 : 11) + "px Archivo, Arial, sans-serif"; try { ctx.letterSpacing = "4px"; } catch (e) {} ctx.fillText("NAVARRETE EVENTS", W / 2, H * 0.47 + (mob ? 38 : 52));
    }
    var im = new Image(); im.onload = function () {
      var s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
      try { ctx.filter = "blur(34px)"; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.filter = "none"; } catch (e) {}
      frost();
    };
    im.onerror = function () { ctx.fillStyle = "#cfc7bb"; ctx.fillRect(0, 0, W, H); frost(); };
    im.src = IMG[0];
    cells = []; cleared = 0; for (var i = 0; i < GX * GY; i++) cells.push(0);
  }
  function mark(x, y, r) {
    var c0 = Math.floor((x - r * .7) / W * GX), c1 = Math.floor((x + r * .7) / W * GX), r0 = Math.floor((y - r * .7) / H * GY), r1 = Math.floor((y + r * .7) / H * GY);
    for (var cy = Math.max(0, r0); cy <= Math.min(GY - 1, r1); cy++) for (var cx = Math.max(0, c0); cx <= Math.min(GX - 1, c1); cx++) { var k = cy * GX + cx; if (!cells[k]) { cells[k] = 1; cleared++; } }
    var cov = cleared / (GX * GY);
    if (cov > 0.34 && !el.classList.contains("is-clear")) { el.classList.add("is-clear"); el.classList.add("is-ready"); }
    if (cov > 0.72 && !entered) setTimeout(enter, 900);
  }
  function wipe(x, y) {
    ctx.globalCompositeOperation = "destination-out";
    var r = brush, steps = last ? Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / (r / 3))) : 1;
    for (var i = 0; i < steps; i++) {
      var t = last ? (i + 1) / steps : 1, px = last ? last.x + (x - last.x) * t : x, py = last ? last.y + (y - last.y) * t : y;
      var g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); mark(px, py, r);
    }
    last = { x: x, y: y }; ctx.globalCompositeOperation = "source-over";
  }
  function enter() {
    if (entered) return; entered = true; try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    cv.style.opacity = 0; el.classList.add("entering");
    setTimeout(function () { el.classList.add("is-leaving"); }, 1000); setTimeout(finish, 2100);
  }
  function finish() { root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }
  function pos(e) { return { x: e.clientX, y: e.clientY }; }
  cv.addEventListener("pointerdown", function (e) { interacted = true; last = null; var q = pos(e); wipe(q.x, q.y); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", function (e) {
    var q = pos(e);
    if (e.pointerType === "mouse") { cur.classList.add("on"); cur.style.transform = "translate(" + q.x + "px," + q.y + "px)"; interacted = true; wipe(q.x, q.y); }
    else if (e.buttons || e.pressure) { interacted = true; wipe(q.x, q.y); }
  });
  cv.addEventListener("pointerup", function () { last = null; }); cv.addEventListener("pointerleave", function () { cur.classList.remove("on"); last = null; });
  el.querySelector(".i-skip").addEventListener("click", enter); el.querySelector(".i-enter").addEventListener("click", enter);
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === "Escape") enter(); });
  // little guided swipe so everybody understands what to do
  function demo() {
    if (interacted) return; var t0 = performance.now(), dur = 2300;
    (function step(now) {
      if (interacted || entered) return; var u = Math.min(1, (now - t0) / dur), e = 0.5 - Math.cos(u * Math.PI) / 2;
      var x = W * (0.2 + 0.6 * e), y = H * (0.47 + Math.sin(u * Math.PI * 2.4) * 0.16);
      wipe(x, y); if (u < 1) requestAnimationFrame(step); else last = null;
    })(t0);
  }
  el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (!entered && cleared < 8) paintFog(); }, 250); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { paintFog(); setTimeout(demo, 1700); });
  if (window.NavarreteApplyLang) window.NavarreteApplyLang();
})();
