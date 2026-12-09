(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LANG_KEY = "navarrete_lang";
  var storedLang = null;
  try { storedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  var state = { lang: storedLang || (NAVARRETE_CONFIG.site.defaultLanguage || "es") };

  function track(eventName, params) {
    params = params || {};
    if (window.gtag && NAVARRETE_CONFIG.integrations.analyticsId) window.gtag("event", eventName, params);
    if (window.fbq && NAVARRETE_CONFIG.integrations.metaPixelId) window.fbq("trackCustom", eventName, params);
    if (window.location.hostname === "localhost" || window.location.protocol === "file:") {
      console.log("[track]", eventName, params);
    }
  }

  /* ------------------------------------------------------------------
     i18n — applies across every page that includes this script
     ------------------------------------------------------------------ */
  function applyLang(lang) {
    state.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);
    var dict = NAVARRETE_I18N[lang] || NAVARRETE_I18N.es;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!dict[key]) return;
      if (el.hasAttribute("data-i18n-attr")) {
        el.setAttribute(el.getAttribute("data-i18n-attr"), dict[key]);
      } else {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang-btn") === lang);
    });

    var activeWord = document.querySelector(".esencia-word.is-active");
    if (activeWord) updateEsenciaCaption(activeWord.getAttribute("data-key"));

    wireWhatsAppLinks();
    document.dispatchEvent(new CustomEvent("navarrete:langchange", { detail: { lang: lang } }));
    track("language_change", { language: lang });
  }

  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () { applyLang(btn.getAttribute("data-lang-btn")); });
  });

  /* ------------------------------------------------------------------
     CENTRAL CONFIG WIRING
     ------------------------------------------------------------------ */
  function wireWhatsAppLinks() {
    var link = buildWhatsAppLink("", state.lang);
    document.querySelectorAll("[data-wa-link]").forEach(function (el) { el.setAttribute("href", link); });
    document.querySelectorAll("[data-wa-link]").forEach(function (el) {
      el.addEventListener("click", function () { track("whatsapp_click", { source: el.id || "wa" }); });
    });
  }

  function wireContactInfo() {
    var ig = NAVARRETE_CONFIG.social.instagram;
    var fb = NAVARRETE_CONFIG.social.facebook;
    var email = NAVARRETE_CONFIG.contact.email;
    var phone = NAVARRETE_CONFIG.contact.phoneDisplay;

    document.querySelectorAll("[data-ig-link]").forEach(function (el) {
      el.href = ig; el.addEventListener("click", function () { track("instagram_click"); });
    });
    document.querySelectorAll("[data-fb-link]").forEach(function (el) {
      el.href = fb; el.addEventListener("click", function () { track("facebook_click"); });
    });
    document.querySelectorAll("[data-email-link]").forEach(function (el) { el.href = "mailto:" + email; el.textContent = email; });
    document.querySelectorAll("[data-phone-text]").forEach(function (el) { el.textContent = phone; });

    var year = document.getElementById("footer-year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------
     ENTRANCE SEQUENCE (homepage only) — skips fast for repeat visitors
     ------------------------------------------------------------------ */
  var entrance = document.getElementById("entrance");
  if (entrance) {
    var hero = document.getElementById("hero");
    function finishEntrance() {
      entrance.classList.add("is-hidden");
      entrance.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
      if (hero) requestAnimationFrame(function () { hero.classList.add("is-ready"); });
    }
    function playEntrance() {
      if (reduceMotion) { finishEntrance(); return; }
      document.body.classList.add("no-scroll");
      var lines = entrance.querySelectorAll(".entrance-line");
      var delays = [900, 2000, 3400, 4700, 5900];
      setTimeout(function () { entrance.classList.add("media-in"); }, 300);
      setTimeout(function () { entrance.classList.add("brand-in"); }, 200);
      lines.forEach(function (line, i) { setTimeout(function () { line.classList.add("is-visible"); }, delays[i] || 900 * (i + 1)); });
      setTimeout(finishEntrance, 7600);
    }
    var skipBtn = document.getElementById("entrance-skip");
    if (skipBtn) skipBtn.addEventListener("click", finishEntrance);
    playEntrance();
  }

  /* ------------------------------------------------------------------
     HEADER SCROLL STATE
     ------------------------------------------------------------------ */
  var header = document.getElementById("site-header");
  if (header) {
    window.addEventListener("scroll", function () { header.classList.toggle("is-scrolled", window.scrollY > 40); }, { passive: true });
  }

  /* ------------------------------------------------------------------
     FULL-SCREEN MENU
     ------------------------------------------------------------------ */
  var fullMenu = document.getElementById("full-menu");
  var menuOpenBtn = document.getElementById("menu-open");
  if (fullMenu && menuOpenBtn) {
    menuOpenBtn.addEventListener("click", function () {
      fullMenu.classList.add("is-open");
      fullMenu.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
    });
    var menuCloseBtn = document.getElementById("menu-close");
    function closeMenu() {
      fullMenu.classList.remove("is-open");
      fullMenu.setAttribute("aria-hidden", "true");
      document.body.classList.remove("no-scroll");
    }
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", closeMenu);
    fullMenu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  }

  /* ------------------------------------------------------------------
     LA ESENCIA — interactive word/image selector (reused on /experience/)
     ------------------------------------------------------------------ */
  var esenciaWords = document.querySelectorAll(".esencia-word");
  var esenciaImages = document.querySelectorAll(".esencia-display img");
  var esenciaCaption = document.getElementById("esencia-caption-text");
  function updateEsenciaCaption(key) {
    if (!esenciaCaption) return;
    var dict = NAVARRETE_I18N[state.lang] || NAVARRETE_I18N.es;
    var copyKey = key + ".copy";
    if (dict[copyKey]) esenciaCaption.textContent = dict[copyKey];
  }
  if (esenciaWords.length) {
    esenciaWords.forEach(function (word) {
      word.addEventListener("click", function () {
        esenciaWords.forEach(function (w) { w.classList.remove("is-active"); });
        word.classList.add("is-active");
        var key = word.getAttribute("data-key");
        esenciaImages.forEach(function (img) { img.classList.toggle("is-active", img.getAttribute("data-key") === key); });
        updateEsenciaCaption(key);
        renderEssenceMatches(key);
        track("esencia_select", { essence: key });
      });
    });
  }
  function renderEssenceMatches(key) {
    var box = document.getElementById("essence-matches");
    if (!box || typeof NAVARRETE_EVENTS === "undefined") return;
    var map = {
      "esencia.dramatico": ["graduacion-pflc-2026", "boda-jc", "xv-allisson"],
      "esencia.intimo": ["boda-dm", "boda-ek", "xv-michelle"],
      "esencia.vibrante": ["xv-cielo", "graduacion-pflc-2024", "xv-nataly"],
      "esencia.inesperado": ["boda-sf", "xv-gretel", "graduacion-pflc-2026"],
      "esencia.elegante": ["boda-ta", "xv-montse", "boda-xx"],
      "esencia.atemporal": ["boda-ek", "boda-dm", "xv-camila"],
    };
    var slugs = map[key] || [];
    box.innerHTML = "";
    var root = box.getAttribute("data-root") || "";
    slugs.forEach(function (slug) {
      var ev = NAVARRETE_EVENTS.filter(function (x) { return x.slug === slug; })[0];
      if (!ev) return;
      var a = document.createElement("a");
      a.className = "match-chip";
      a.href = root + "portfolio/" + ev.slug + ".html";
      a.textContent = ev.title;
      box.appendChild(a);
    });
  }

  /* ------------------------------------------------------------------
     EVENT GRID RENDERER — data-driven from the real catalog (events.js)
     ------------------------------------------------------------------ */
  var SPAN_PATTERN = ["span-8", "span-4", "span-4", "span-4", "span-4", "span-6", "span-6", "span-3", "span-3", "span-3", "span-3", "span-8", "span-4"];
  function renderEventGrid(container, opts) {
    if (!container || typeof NAVARRETE_EVENTS === "undefined") return;
    opts = opts || {};
    var root = opts.root || "";
    var slugs = opts.slugs;
    var flipImages = opts.flipImages || {};
    var list = slugs === "all" ? NAVARRETE_EVENTS : NAVARRETE_EVENTS.filter(function (p) { return slugs.indexOf(p.slug) !== -1; });
    container.innerHTML = "";
    var catLabelKey = { bodas: "work.filter.bodas", xv: "work.filter.xv", privadas: "work.filter.privadas" };
    list.forEach(function (ev, idx) {
      var a = document.createElement("a");
      var span = opts.uniformSpan ? opts.uniformSpan : (opts.spanOverride ? opts.spanOverride[idx] : SPAN_PATTERN[idx % SPAN_PATTERN.length]);
      a.className = "p-item " + span;
      a.setAttribute("data-cat", ev.category);
      a.href = root + "portfolio/" + ev.slug + ".html";
      var backSrc = flipImages[ev.slug];
      if (backSrc) {
        a.classList.add("flip-card");
        a.innerHTML =
          '<div class="p-media flip-inner">' +
            '<div class="flip-face flip-front"><img src="' + root + ev.hero + '" loading="lazy" alt="' + ev.title + '"></div>' +
            '<div class="flip-face flip-back"><img src="' + root + backSrc + '" loading="lazy" alt="' + ev.title + '"></div>' +
          '</div>' +
          '<div class="p-overlay"><span class="p-cat" data-i18n="' + catLabelKey[ev.category] + '"></span>' +
          '<span class="p-title serif">' + ev.title + '</span>' +
          '<span class="p-link" data-i18n="work.view"></span></div>';
      } else {
        a.innerHTML =
          '<div class="p-media"><img src="' + root + ev.hero + '" loading="lazy" alt="' + ev.title + '"></div>' +
          '<div class="p-overlay"><span class="p-cat" data-i18n="' + catLabelKey[ev.category] + '"></span>' +
          '<span class="p-title serif">' + ev.title + '</span>' +
          '<span class="p-link" data-i18n="work.view"></span></div>';
      }
      container.appendChild(a);
    });
    applyLang(state.lang);
    wireLightboxTriggers();
    wireCardTracking();
  }
  window.NavarreteRenderEventGrid = renderEventGrid;
  window.NavarreteApplyLang = function () { applyLang(state.lang); };

  /* ------------------------------------------------------------------
     PROJECT GRID RENDERER — data-driven, used on home + /portfolio/
     ------------------------------------------------------------------ */
  function renderProjectGrid(container, opts) {
    if (!container || typeof NAVARRETE_PROJECTS === "undefined") return;
    opts = opts || {};
    var root = opts.root || "";
    var slugs = opts.slugs; // array of slugs, or "all"
    var list = slugs === "all" ? NAVARRETE_PROJECTS : NAVARRETE_PROJECTS.filter(function (p) { return slugs.indexOf(p.slug) !== -1; });
    container.innerHTML = "";
    list.forEach(function (p, idx) {
      var el = document.createElement(p.page ? "a" : "div");
      el.className = "p-item " + (p.span || "span-4");
      el.setAttribute("data-cat", p.category);
      if (p.page) {
        el.href = root + p.page;
      } else {
        el.classList.add("lightbox-trigger");
        el.setAttribute("data-lightbox", "portfolio-" + (opts.groupName || "grid"));
        el.href = "#";
      }
      var titleText = p.titleKey ? "" : (p.title[state.lang] || p.title.es);
      var catText = "";
      el.innerHTML =
        '<div class="p-media"><img src="' + root + p.hero + '" loading="lazy" alt=""></div>' +
        '<div class="p-overlay"><span class="p-cat" ' + (p.catKey ? 'data-i18n="' + p.catKey + '"' : "") + ">" + catText + '</span>' +
        '<span class="p-title serif" ' + (p.titleKey ? 'data-i18n="' + p.titleKey + '"' : "") + ">" + titleText + '</span>' +
        '<span class="p-link" data-i18n="work.view">' + "" + "</span></div>";
      container.appendChild(el);
    });
    applyLang(state.lang);
    wireLightboxTriggers();
    wireCardTracking();
  }
  window.NavarreteRenderGrid = renderProjectGrid;

  /* ------------------------------------------------------------------
     PORTFOLIO FILTER
     ------------------------------------------------------------------ */
  function wireCardTracking() {
    document.querySelectorAll(".p-item").forEach(function (item) {
      item.addEventListener("click", function () {
        var t = item.querySelector(".p-title");
        track("portfolio_project_open", { project: t ? t.textContent : "" });
      });
    });
  }
  document.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest(".filter-chip") : null;
    if (!chip) return;
    var chips = chip.parentElement.querySelectorAll(".filter-chip");
    chips.forEach(function (c) { c.classList.remove("is-active"); });
    chip.classList.add("is-active");
    var filter = chip.getAttribute("data-filter");
    document.querySelectorAll(".p-item").forEach(function (item) {
      var match = filter === "all" || item.getAttribute("data-cat") === filter;
      item.classList.toggle("is-hidden", !match);
    });
  });

  /* ------------------------------------------------------------------
     SCROLL REVEALS
     ------------------------------------------------------------------ */
  function setupObserver(selector, className, threshold) {
    var els = document.querySelectorAll(selector);
    if (!els.length) return;
    if (reduceMotion) { els.forEach(function (el) { el.classList.add(className); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) entry.target.classList.add(className); });
    }, { threshold: selector === ".reveal" ? 0.01 : (threshold || 0.35), rootMargin: selector === ".reveal" ? "0px 0px -6% 0px" : "0px" });
    els.forEach(function (el) { io.observe(el); });
  }
  setupObserver(".reveal", "is-visible", 0.2);
  setupObserver(".m-line", "is-visible", 0.6);
  setupObserver(".f-line", "is-visible", 0.6);
  setupObserver(".final-brand", "is-visible", 0.6);
  setupObserver(".final-tagline", "is-visible", 0.6);
  setupObserver(".reveal-wow", "is-visible", 0.7);

  /* ------------------------------------------------------------------
     SCROLL PROGRESS BAR
     ------------------------------------------------------------------ */
  var progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    function updateScrollProgress() {
      var h = document.documentElement;
      var scrolled = h.scrollTop || document.body.scrollTop;
      var height = h.scrollHeight - h.clientHeight;
      progressBar.style.width = (height > 0 ? (scrolled / height) * 100 : 0) + "%";
    }
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  /* ------------------------------------------------------------------
     MAGNETIC BUTTONS
     ------------------------------------------------------------------ */
  var isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (isFinePointer && !reduceMotion) {
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.classList.add("btn-magnetic");
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," + (e.clientY - r.top - r.height / 2) * 0.35 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ------------------------------------------------------------------
     BEFORE / AFTER REVEAL SLIDER(S) — supports multiple per page
     ------------------------------------------------------------------ */
  document.querySelectorAll(".reveal-slider").forEach(function (slider) {
    var afterWrap = slider.querySelector(".reveal-after-wrap");
    var handle = slider.querySelector(".reveal-handle");
    if (!afterWrap || !handle) return;
    var dragging = false;
    function setPosition(pct) {
      pct = Math.max(2, Math.min(98, pct));
      afterWrap.style.clipPath = "inset(0 0 0 " + pct + "%)";
      handle.style.left = pct + "%";
    }
    function posFromEvent(clientX) {
      var r = slider.getBoundingClientRect();
      return ((clientX - r.left) / r.width) * 100;
    }
    function onMove(clientX) { setPosition(posFromEvent(clientX)); }
    slider.addEventListener("mousedown", function (e) { dragging = true; onMove(e.clientX); });
    window.addEventListener("mousemove", function (e) { if (dragging) onMove(e.clientX); });
    window.addEventListener("mouseup", function () { dragging = false; });
    slider.addEventListener("touchstart", function (e) { dragging = true; onMove(e.touches[0].clientX); }, { passive: true });
    slider.addEventListener("touchmove", function (e) { if (dragging) onMove(e.touches[0].clientX); }, { passive: true });
    slider.addEventListener("touchend", function () { dragging = false; });

    var revealed = false;
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !revealed) {
          revealed = true;
          setPosition(35);
          setTimeout(function () { setPosition(65); }, 700);
          setTimeout(function () { setPosition(50); }, 1400);
        }
      });
    }, { threshold: 0.4 });
    revealIO.observe(slider);
  });

  /* ------------------------------------------------------------------
     LIGHTBOX GALLERY
     ------------------------------------------------------------------ */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCaption = document.getElementById("lb-caption");
  var lbGroups = {};
  var lbCurrentGroup = [];
  var lbCurrentIndex = 0;

  function wireLightboxTriggers() {
    if (!lb) return;
    document.querySelectorAll(".lightbox-trigger").forEach(function (el) {
      if (el.dataset.lbWired) return;
      el.dataset.lbWired = "1";
      var group = el.getAttribute("data-lightbox") || "default";
      if (!lbGroups[group]) lbGroups[group] = [];
      var img = el.querySelector("img");
      if (!img) return;
      lbGroups[group].push({ src: img.src, caption: el.getAttribute("data-caption") || "" });
      var idx = lbGroups[group].length - 1;
      el.addEventListener("click", function (e) {
        e.preventDefault();
        openLightbox(group, idx);
      });
    });
  }
  function openLightbox(group, idx) {
    lbCurrentGroup = lbGroups[group]; lbCurrentIndex = idx;
    renderLightbox();
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }
  function renderLightbox() {
    var item = lbCurrentGroup[lbCurrentIndex];
    lbImg.classList.remove("is-shown");
    var tmp = new Image();
    tmp.onload = function () {
      lbImg.src = item.src; lbCaption.textContent = item.caption;
      requestAnimationFrame(function () { lbImg.classList.add("is-shown"); });
    };
    tmp.src = item.src;
  }
  function closeLightbox() {
    lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }
  if (lb) {
    wireLightboxTriggers();
    var lbClose = document.getElementById("lb-close");
    var lbNext = document.getElementById("lb-next");
    var lbPrev = document.getElementById("lb-prev");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
    if (lbNext) lbNext.addEventListener("click", function () { lbCurrentIndex = (lbCurrentIndex + 1) % lbCurrentGroup.length; renderLightbox(); });
    if (lbPrev) lbPrev.addEventListener("click", function () { lbCurrentIndex = (lbCurrentIndex - 1 + lbCurrentGroup.length) % lbCurrentGroup.length; renderLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight" && lbNext) lbNext.click();
      if (e.key === "ArrowLeft" && lbPrev) lbPrev.click();
    });
  }

  /* ------------------------------------------------------------------
     INQUIRY FORM — multi-step, validated, posts to configured endpoint
     ------------------------------------------------------------------ */
  var form = document.getElementById("inquiry-form");
  if (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    var progress = document.getElementById("form-progress");
    var current = 0;
    var answers = {};
    var startedTracked = false;

    steps.forEach(function () { var bar = document.createElement("div"); bar.className = "bar"; progress.appendChild(bar); });
    var bars = progress.querySelectorAll(".bar");
    function renderProgress() { bars.forEach(function (bar, i) { bar.classList.toggle("is-done", i < current); bar.classList.toggle("is-active", i === current); }); }
    function showStep(i) { steps.forEach(function (s, idx) { s.classList.toggle("is-active", idx === i); }); renderProgress(); }
    showStep(0);

    form.addEventListener("input", function () { if (!startedTracked) { track("inquiry_started"); startedTracked = true; } });
    form.querySelectorAll(".option-grid").forEach(function (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest(".option-pill");
        if (!btn) return;
        if (!startedTracked) { track("inquiry_started"); startedTracked = true; }
        grid.querySelectorAll(".option-pill").forEach(function (b) { b.classList.remove("is-selected"); });
        btn.classList.add("is-selected");
        answers[grid.getAttribute("data-field")] = btn.getAttribute("data-value");
      });
    });
    form.querySelectorAll(".next-step").forEach(function (btn) { btn.addEventListener("click", function () { if (current < steps.length - 1) { current++; showStep(current); } }); });
    form.querySelectorAll(".prev-step").forEach(function (btn) { btn.addEventListener("click", function () { if (current > 0) { current--; showStep(current); } }); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      fd.forEach(function (val, key) { answers[key] = val; });
      var errorEl = document.getElementById("form-error");
      errorEl.textContent = "";
      if (!answers.nombre || !answers.email || !answers.telefono) {
        var dict = NAVARRETE_I18N[state.lang] || NAVARRETE_I18N.es;
        errorEl.textContent = dict["contacto.error"];
        return;
      }
      answers.language = state.lang;
      answers.source_page = window.location.href;
      answers.timestamp = new Date().toISOString();
      track("inquiry_completed", { event_type: answers.tipo, essence: answers.esencia });

      var endpoint = NAVARRETE_CONFIG.integrations.formEndpoint;
      function showSuccess() { form.style.display = "none"; document.getElementById("form-result").classList.add("is-active"); }
      if (!endpoint) {
        // No backend configured yet: never claim the inquiry was received.
        // Send the visitor to WhatsApp with their answers instead.
        console.warn("[Navarrete] formEndpoint is not configured in assets/js/config.js — inquiry was NOT saved. See setup/GOOGLE-SHEETS-SETUP.md");
        var dictNo = NAVARRETE_I18N[state.lang] || NAVARRETE_I18N.es;
        var summary = [answers.tipo, answers.fecha, answers.lugar, answers.invitados, answers.esencia]
          .filter(Boolean).join(" · ");
        errorEl.innerHTML = dictNo["contacto.error"] +
          ' <a href="' + buildWhatsAppLink(summary || "Iniciar Proyecto", state.lang) +
          '" target="_blank" rel="noopener" style="color:var(--champagne);">' + dictNo["contacto.errorcta"] + "</a>";
        track("form_error", { reason: "no_endpoint_configured" });
        return;
      }
      // NOTE: Content-Type is text/plain on purpose. It keeps this a CORS
      // "simple request", so the browser skips the preflight OPTIONS call that
      // Google Apps Script Web Apps do not answer. The Apps Script parses the
      // body with JSON.parse(e.postData.contents) regardless of this header.
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(answers)
      })
        .then(function (res) { if (!res.ok) throw new Error("Submit failed"); return res.text(); })
        .then(function (text) {
          var ok = true;
          try { ok = JSON.parse(text).result !== "error"; } catch (err) { /* non-JSON reply: treat as success */ }
          if (!ok) throw new Error("Backend reported an error");
          showSuccess();
        })
        .catch(function () {
          var dict = NAVARRETE_I18N[state.lang] || NAVARRETE_I18N.es;
          errorEl.innerHTML = dict["contacto.error"] + ' <a href="' + buildWhatsAppLink("Iniciar Proyecto", state.lang) + '" target="_blank" rel="noopener" style="color:var(--champagne);">' + dict["contacto.errorcta"] + "</a>";
          track("form_error");
        });
    });
  }

  /* ------------------------------------------------------------------
     VIDEO SCRUB — scroll-controlled transformation video
     ------------------------------------------------------------------ */
  document.querySelectorAll(".scrub-wrap").forEach(function (wrap) {
    var video = wrap.querySelector("video");
    var fill = wrap.querySelector(".scrub-progress-fill");
    var captions = wrap.querySelectorAll(".scrub-caption");
    if (!video) return;
    var ready = false;
    video.addEventListener("loadedmetadata", function () { ready = true; });
    video.setAttribute("muted", ""); video.muted = true;
    video.play().catch(function () {}); video.pause();

    function update() {
      var r = wrap.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var scrolled = Math.min(Math.max(-r.top, 0), total);
      var pct = total > 0 ? scrolled / total : 0;
      if (ready && video.duration) {
        try { video.currentTime = pct * video.duration; } catch (e) {}
      }
      if (fill) fill.style.width = (pct * 100) + "%";
      captions.forEach(function (cap) {
        var from = parseFloat(cap.getAttribute("data-from"));
        var to = parseFloat(cap.getAttribute("data-to"));
        cap.classList.toggle("is-visible", pct >= from && pct < to);
      });
    }
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) {
        requestAnimationFrame(function () { update(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
    update();
  });

  /* ------------------------------------------------------------------
     PHOTO CAROUSEL — continuous crawl, pauses on hover, seamless loop
     ------------------------------------------------------------------ */
  document.querySelectorAll(".carousel-wrap").forEach(function (wrap) {
    var track = wrap.querySelector(".carousel-track");
    var prevBtn = wrap.querySelector(".carousel-prev");
    var nextBtn = wrap.querySelector(".carousel-next");
    if (!track) return;

    // Duplicate the slide set once so the crawl can loop seamlessly.
    var originalHTML = track.innerHTML;
    track.innerHTML = originalHTML + originalHTML;
    var halfWidth = 0;
    function measure() { halfWidth = track.scrollWidth / 2; }
    measure();
    window.addEventListener("resize", measure);

    function slideStep() {
      var slide = track.querySelector(".carousel-slide");
      return slide ? slide.getBoundingClientRect().width + 18 : 300;
    }
    var pos = 0; // float accumulator — scrollLeft itself is integer-rounded by the browser
    if (nextBtn) nextBtn.addEventListener("click", function () { pos += slideStep(); if (pos >= halfWidth) pos -= halfWidth; track.scrollTo({ left: pos, behavior: "smooth" }); });
    if (prevBtn) prevBtn.addEventListener("click", function () { pos -= slideStep(); if (pos < 0) pos += halfWidth; track.scrollTo({ left: pos, behavior: "smooth" }); });

    if (!reduceMotion) {
      var paused = false;
      track.addEventListener("mouseenter", function () { paused = true; });
      track.addEventListener("mouseleave", function () { paused = false; });
      track.addEventListener("touchstart", function () { paused = true; }, { passive: true });
      var speed = 0.6; // px per frame, slow continuous crawl
      (function crawl() {
        if (!paused) {
          pos += speed;
          if (pos >= halfWidth) { pos -= halfWidth; }
          track.scrollLeft = pos;
        }
        requestAnimationFrame(crawl);
      })();
    }
  });

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  wireContactInfo();
  wireWhatsAppLinks();
  wireLightboxTriggers();
  wireCardTracking();
  applyLang(state.lang);
})();
