/* NAVARRETE EVENTS — editorial home interactions (no dependencies) */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Paired crossfade galleries: both frames advance together, arrows control both */
  var frames = Array.prototype.slice.call(document.querySelectorAll(".ed-gal"));
  if (frames.length) {
    var idx = 0, timer = null;
    var len = Math.min.apply(null, frames.map(function (f) { return f.querySelectorAll("img").length; }));
    function show(n) {
      idx = (n + len) % len;
      frames.forEach(function (f, fi) {
        var imgs = f.querySelectorAll("img");
        // right frame is offset by one so the pair never repeats the same moment
        var i = (idx + fi) % len;
        imgs.forEach(function (img, k) { img.classList.toggle("is-on", k === i); });
      });
    }
    function auto() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { show(idx + 1); }, 5200); }
    document.querySelectorAll("[data-gal]").forEach(function (b) {
      b.addEventListener("click", function () { show(idx + (b.getAttribute("data-gal") === "next" ? 1 : -1)); auto(); });
    });
    show(0); auto();
  }

  /* Testimonials: text + photo swap */
  var quotes = document.querySelectorAll(".ed-quote");
  var photos = document.querySelectorAll(".ed-testi-photos img");
  var tabs = document.querySelectorAll(".ed-testi-tabs button");
  if (quotes.length) {
    var q = 0, qt = null;
    function setQ(n) {
      q = (n + quotes.length) % quotes.length;
      quotes.forEach(function (el, i) { el.classList.toggle("is-on", i === q); });
      photos.forEach(function (el, i) { el.classList.toggle("is-on", i === q); });
      tabs.forEach(function (el, i) { el.classList.toggle("is-on", i === q); });
    }
    function qAuto() { if (reduce) return; clearInterval(qt); qt = setInterval(function () { setQ(q + 1); }, 9000); }
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { setQ(i); qAuto(); }); });
    setQ(0); qAuto();
  }

  /* Background videos: autoplay when visible, pause when off-screen, still image if motion is reduced */
  var vids = document.querySelectorAll(".ed-bgvideo");
  vids.forEach(function (v) {
    v.muted = true; v.setAttribute("playsinline", "");
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); return; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
  if (!reduce && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target.querySelector(".ed-bgvideo");
        if (!v) return;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: 0.01 });
    document.querySelectorAll(".ed-hero, .ed-video").forEach(function (sec) { vio.observe(sec); });
  }
})();
