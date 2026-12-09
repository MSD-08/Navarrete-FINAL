/* NVAudio — tiny synthesized sound engine (no audio files). Starts after the first user gesture (browser policy). */
(function () {
  "use strict";
  var ctx = null, master = null, muted = false, padReq = null, padNodes = null, noiseBuf = null, root = document.documentElement;
  try { muted = localStorage.getItem("nv_muted") === "1"; } catch (e) {}
  function mark() { root.classList.toggle("nv-muted", muted); root.classList.toggle("nv-sound-on", !!ctx && ctx.state === "running" && !muted); }
  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
    var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noiseBuf = b; return ctx;
  }
  function ok() { return ctx && ctx.state === "running"; }
  function env(g, t, a, peak, dur) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  function tone(f, type, vol, a, dur, delay, detune) {
    if (!ok()) return; var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune; env(g, t, a, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, type, f0, f1, delay, q) {
    if (!ok()) return; var t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q || 0.8; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  var A = window.NVAudio = {
    pad: function (notes, fade) {
      padReq = { n: notes, f: fade || 3 }; if (!ok() || padNodes) return; startPad();
    },
    stopPad: function (sec) {
      padReq = null; if (!padNodes || !ok()) return; var t = ctx.currentTime, g = padNodes.g; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + (sec || 1.5));
      var p = padNodes; padNodes = null; setTimeout(function () { p.o.forEach(function (o) { try { o.stop(); } catch (e) {} }); }, (sec || 1.5) * 1000 + 100);
    },
    chime: function (f, vol, delay) { tone(f, "sine", vol || 0.1, 0.01, 2.4, delay); tone(f * 2.01, "sine", (vol || 0.1) * 0.35, 0.01, 1.6, delay); tone(f * 3.99, "sine", (vol || 0.1) * 0.12, 0.01, 0.9, delay); },
    sparkle: function () { for (var i = 0; i < 7; i++) A.chime(1500 + Math.random() * 2600, 0.035, i * 0.07); },
    whoosh: function (f0, f1, dur, vol) { noise(dur || 1, vol || 0.15, "bandpass", f0 || 300, f1 || 3000, 0, 1.2); },
    boom: function (vol) { if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(34, t + 1.1); env(g, t, 0.01, vol || 0.5, 1.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.4); noise(0.5, (vol || 0.5) * 0.3, "lowpass", 900, 80, 0, 0.7); },
    swell: function (dur, vol) { noise(dur || 2, vol || 0.12, "bandpass", 200, 4200, 0, 0.9); tone(220, "sawtooth", (vol || 0.12) * 0.25, dur * 0.8, dur, 0); },
    rumble: function (dur, vol) { noise(dur || 2, vol || 0.2, "lowpass", 160, 60, 0, 0.5); },
    pop: function () { if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.14); env(g, t, 0.004, 0.55, 0.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3); noise(0.25, 0.3, "highpass", 1800, 5000, 0, 0.6); },
    fizz: function (dur, vol) { noise(dur || 2, vol || 0.05, "highpass", 5000, 7000, 0, 0.5); },
    tick: function () { tone(1800, "square", 0.03, 0.002, 0.05, 0); },
    /* tape rewind: rising-falling whine + noise */
    tape: function (dur) { if (!ok()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(2200, t + dur); env(g, t, 0.05, 0.07, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.1); noise(dur, 0.1, "bandpass", 600, 4000, 0, 2); },
    mute: function (m) { muted = !!m; try { localStorage.setItem("nv_muted", muted ? "1" : "0"); } catch (e) {} if (master) master.gain.value = muted ? 0 : 0.9; mark(); },
    toggle: function () { A.mute(!muted); if (!muted) wake(); return !muted; },
    isOn: function () { return ok() && !muted; }
  };
  function startPad() {
    if (!padReq || !ok()) return; var t = ctx.currentTime, g = ctx.createGain(), o = [], lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11, t + padReq.f); g.connect(lp); lp.connect(master);
    padReq.n.forEach(function (f, i) { [-7, 7].forEach(function (dt) { var x = ctx.createOscillator(); x.type = i % 2 ? "triangle" : "sawtooth"; x.frequency.value = f; x.detune.value = dt; var xg = ctx.createGain(); xg.gain.value = 0.18 / padReq.n.length; x.connect(xg); xg.connect(g); x.start(t); o.push(x); }); });
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.18; lg.gain.value = 500; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t); o.push(lfo);
    padNodes = { g: g, o: o };
  }
  function wake() {
    if (!ensure()) return;
    var go = function () { mark(); if (padReq && !padNodes) startPad(); };
    if (ctx.state === "suspended") ctx.resume().then(go).catch(function () {}); else go();
  }
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });
  mark();
})();
