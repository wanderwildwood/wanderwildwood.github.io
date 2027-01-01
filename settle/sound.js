/* The sound of the water, made here as the app makes it (its WaveSound.kt) and nothing recorded: noise through a low
   filter whose corner moves, rising and brightening for the four seconds in, falling and dulling for the six out, and
   the fizz of foam on the sand over that. Here it swells and falls closer to the water's edge than in the app, where
   the eyes may be closed. Off until asked for. It keeps time with the picture: settleClock is the
   moment the shore's first breath began. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext, btn = document.getElementById('sound');
  if (!AC || !btn) return;
  var RATE = 22050, IN = 4, OUT = 6, TAIL = 0.3, CREST = 0.20, FIZZ = 0.016, WAVES = 3, KEY = 'settle-sound';
  var ctx = null, out = null, buf = null, src = null, want = false, began = 0;

  function raw(n, tail, rising) {
    var o = new Float32Array(n + tail), a1 = 0, a2 = 0, wob = Math.random() * 2 * Math.PI, attack = RATE * 0.15;
    for (var i = 0; i < o.length; i++) {
      var t = Math.min(1, i / n), corner = rising ? 250 + 2250 * Math.pow(t, 1.2) : 350 + 2150 * Math.exp(-1.6 * t);
      var k = 1 - Math.exp(-2 * Math.PI * corner / RATE), white = Math.random() * 2 - 1;
      a1 += k * (white - a1); a2 += k * (a1 - a2);
      var env = rising ? 0.02 + 0.98 * Math.pow(t, 0.8) : Math.exp(-0.9 * t) * Math.pow(1 - t, 1.1);
      env *= 1 + 0.10 * Math.sin(2 * Math.PI * 0.7 * i / RATE + wob);
      if (!rising && i < attack) env *= i / attack;
      if (i >= n) env *= 1 - (i - n) / tail;
      o[i] = a2 * env;
    }
    return o;
  }
  function fizz(n) {
    var k = 1 - Math.exp(-2 * Math.PI * 3200 / RATE), low = 0, o = new Float32Array(n), sum = 0, i;
    for (i = 0; i < n; i++) { var w = Math.random() * 2 - 1; low += k * (w - low); o[i] = w - low; sum += o[i] * o[i]; }
    var g = FIZZ / Math.sqrt(sum / n) / 0.47;
    for (i = 0; i < n; i++) { var s = i / RATE; o[i] *= g * (1 - Math.exp(-s / 0.25)) * Math.exp(-s / 1.1); }
    return o;
  }
  function render() {      // three waves, no two quite alike, then round again
    var inN = IN * RATE, outN = OUT * RATE, one = inN + outN, b = ctx.createBuffer(1, WAVES * one, RATE), d = b.getChannelData(0);
    for (var w = 0; w < WAVES; w++) {
      var a = raw(inN, TAIL * RATE | 0, true), z = raw(outN, 0, false), f = fizz(outN), sum = 0, from = inN - RATE * 0.3 | 0, i;
      for (i = from; i < inN; i++) sum += a[i] * a[i];
      var g = CREST / Math.sqrt(sum / (inN - from));
      for (i = 0; i < a.length; i++) d[w * one + i] += a[i] * g;
      for (i = 0; i < outN; i++) d[w * one + inN + i] += z[i] * g + f[i];
    }
    return b;
  }

  function label() {
    var s = want ? 'Sound: on' : 'Sound: off';
    btn.title = s; btn.setAttribute('aria-label', s); btn.setAttribute('aria-pressed', want ? 'true' : 'false');
  }
  function hush() { if (src) { try { src.stop(); } catch (e) {} src = null; } }
  function lag() { return ctx.outputLatency || ctx.baseLatency || 0; }      // how long the speakers take
  function due() { return (performance.now() - window.settleClock) / 1000 + lag(); }
  function keep() {        // out of step (the computer slept, other speakers): begin again in step
    if (!src || !ctx || ctx.state !== 'running') return;
    var off = Math.abs(due() - (ctx.currentTime - began)) % 10;
    if (Math.min(off, 10 - off) > 0.15) play();
  }
  setInterval(keep, 4000);
  function play() {        // from where the picture's breath is now
    if (!want || document.hidden || !ctx || ctx.state !== 'running') return;
    hush(); if (!buf) buf = render();
    src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(out);
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setValueAtTime(0, ctx.currentTime); out.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.6);
    var at = due(); began = ctx.currentTime - at;
    src.start(0, at % buf.duration);
  }
  function start() {
    if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); }
    ctx.resume().then(play, function () {});
  }
  function stop() { hush(); if (ctx) ctx.suspend(); }

  btn.addEventListener('click', function () {
    want = !want; label(); try { localStorage.setItem(KEY, want ? '1' : '0'); } catch (e) {}
    if (want) start(); else stop();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (want && ctx) start(); });   // (quiet while it isn't looked at)
  try { want = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (want) {              // left on last time: it can only start at a touch
    var first = function (e) {
      removeEventListener('click', first, true); removeEventListener('keydown', first, true);
      if (want && !btn.contains(e.target)) start();
    };
    addEventListener('click', first, true); addEventListener('keydown', first, true);
  }
  btn.hidden = false; label();
})();
