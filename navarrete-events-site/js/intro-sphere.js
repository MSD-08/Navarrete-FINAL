/* INTRO 1 — SPHERE OF MEMORIES: a draggable 3D globe of photos. Click ENTRAR (or any photo) to dive inside. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro3d");
  if (!el) return;
  if (!root.classList.contains("has-intro")) { el.parentNode.removeChild(el); return; }
  var KEY = el.getAttribute("data-key") || "nv_i1";
  var scene = el.querySelector(".sp-scene"), world = el.querySelector(".sp-world");
  var SRC = []; for (var i = 1; i <= 16; i++) SRC.push("img/fly/f" + ("0" + i).slice(-2) + ".jpg");
  ["boda-dm","xv-cielo","xv-allisson","boda-jc","xv-nataly","boda-sf","xv-camila-2","boda-ta","xv-michelle","graduacion-pflc-2026","xv-gretel","boda-ek","xv-montse","xv-ase","boda-xx","xv-camila","graduacion-pflc-2024"].forEach(function (s) { SRC.push("img/ring/" + s + ".jpg"); });
  var rx = -12, ry = 0, vx = 0.16, vy = 0, drag = null, moved = 0, diving = false, diveT = 0, last = 0, raf = 0, R = 280, ready = false;

  function build() {
    var vw = innerWidth, vh = innerHeight, mob = vw < 760, N = mob ? 38 : 56, size = Math.min(vw, vh * 1.05);
    R = size * (mob ? 0.38 : 0.285);
    var tw = R * (mob ? 0.5 : 0.42), th = tw * 1.3;
    world.innerHTML = '<div class="sp-core"></div>';
    var ga = Math.PI * (3 - Math.sqrt(5));
    for (var k = 0; k < N; k++) {
      var y = 1 - (k / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th_ = k * ga, x = Math.cos(th_) * rad, z = Math.sin(th_) * rad;
      var lon = Math.atan2(x, z) * 180 / Math.PI, lat = Math.asin(y) * 180 / Math.PI;
      var t = document.createElement("a"); t.className = "sp-tile"; t.href = "#";
      t.style.cssText = "width:" + tw + "px;height:" + th + "px;margin:" + (-th / 2) + "px 0 0 " + (-tw / 2) + "px;transform:rotateY(" + lon + "deg) rotateX(" + (-lat) + "deg) translateZ(" + R + "px)";
      t.innerHTML = '<span class="sp-in"><img src="' + SRC[k % SRC.length] + '" alt="" decoding="async" draggable="false"></span>';
      world.appendChild(t);
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    var dz = 0;
    if (diving) {
      diveT += dt; var u = Math.min(1, diveT / 1.5), e = u * u * u;
      dz = e * (R + 1500); vx = 0.16 + e * 3.2;
      if (u > 0.55) el.classList.add("is-leaving");
      if (u >= 1) { finish(); return; }
    }
    if (!drag) { ry += vx * dt * 60 * 0.5; ry += vy; rx += (Math.max(-45, Math.min(45, rx)) - rx) * 0.05; vy *= 0.94; }
    world.style.transform = "translateZ(" + dz + "px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
  }
  function dive() { if (diving) return; diving = true; try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  function finish() { cancelAnimationFrame(raf); root.classList.remove("has-intro"); root.classList.add("fly-done"); if (el.parentNode) el.parentNode.removeChild(el); window.scrollTo(0, 0); }

  scene.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY }; moved = 0; try { scene.setPointerCapture(e.pointerId); } catch (x) {} });
  scene.addEventListener("pointermove", function (e) {
    if (!drag) { var nx = (e.clientY / innerHeight - 0.5) * -10; if (!diving) rx += (nx - 0 - rx) * 0.0; return; }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
    ry += dx * 0.34; rx = Math.max(-55, Math.min(55, rx - dy * 0.26)); vy = dx * 0.034; drag.x = e.clientX; drag.y = e.clientY;
    el.classList.add("has-moved");
  });
  function up() { drag = null; }
  scene.addEventListener("pointerup", up); scene.addEventListener("pointercancel", up);
  scene.addEventListener("click", function (e) { e.preventDefault(); if (moved < 8 && e.target.closest && e.target.closest(".sp-tile")) dive(); });
  el.addEventListener("wheel", function (e) { e.preventDefault(); vy += (e.deltaY + e.deltaX) * 0.004; }, { passive: false });
  el.querySelector(".i-skip").addEventListener("click", function () { dive(); });
  el.querySelector(".i-enter").addEventListener("click", dive);
  window.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === "Escape") dive(); if (e.key === "ArrowLeft") vy -= 1.2; if (e.key === "ArrowRight") vy += 1.2; });
  el.addEventListener("dragstart", function (e) { e.preventDefault(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  build(); if (window.NavarreteApplyLang) window.NavarreteApplyLang();
  setTimeout(function () { el.classList.add("is-ready"); ready = true; }, 900);
  raf = requestAnimationFrame(frame);
})();
