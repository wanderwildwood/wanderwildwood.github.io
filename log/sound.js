/* The wood's sound, the game's own (its Sound.kt, its list and its files, cut shorter for a page): a bed for the day's
   weather, the wind over it on a windy day, whoever calls in that season, and the fall's creaks, tear and crash. It
   follows the day the page shows. Off until asked for, and nothing is fetched till then.
   The calls come about twice as often as in the game, where a day is a day; here a season goes by in a minute. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext, btn = document.getElementById('sound');
  if (!AC || !btn || !window.fetch) return;
  var KEY = 'log-sound', BED = 0.8, WIND = 0.64, X = 2;
  // at which picture, how loud, how fast: the tree comes down slower here than in the game, so the tear is drawn out a little
  // and a last creak carries it to the ground
  var FALL = { 1: ['creak1', 1, 1], 3: ['creak2', 1, 1], 4: ['tear', 1, 0.78], 12: ['creak1', 0.6, 0.9], 20: ['crash', 1, 1] };
  // (file, seconds between, how loud, when: the gates the page's own open() reads; w: only while that is on the log)
  var CALLS = [
    ['wren', 14, 30, 0.8, { doy: [60, 181] }], ['jay', 30, 80, 0.7, {}, 'life_jay'], ['chickadee', 30, 80, 0.6, {}],
    ['chickadee2', 35, 90, 0.6, { doy: [32, 166] }], ['woodpecker', 60, 140, 0.7, { from: 121, to: 320 }],
    ['woodpecker', 25, 60, 0.75, { from: 121, to: 320 }, 'beings_woodpecker'], ['beetles', 10, 30, 0.55, { from: 2, to: 120 }],
    ['thrush_winter', 18, 45, 0.6, { doy: [288, 92] }], ['thrush_summer', 20, 45, 0.6, { doy: [134, 196] }],
    ['frogs', 25, 60, 0.5, { doy: [1, 141], wet: 1 }], ['drip', 3, 9, 0.5, { wet: 1 }],
    ['fogdrip', 6, 14, 0.6, { sky: ['fog'], doy: [156, 245] }], ['chatter', 50, 130, 0.65, { doy: [182, 243], p: 0.35 }],
    ['chatter', 25, 70, 0.65, { doy: [244, 319], p: 0.35 }], ['chatter', 50, 130, 0.65, { doy: [320, 90], p: 0.35 }],
    ['bugle', 90, 240, 0.45, { doy: [237, 304], p: 0.3 }]
  ].map(function (c) { return { f: c[0], lo: c[1], hi: c[2], v: c[3], g: c[4], w: c[5], at: 0 }; });
  var WATER = { drip: 1, fogdrip: 1, beetles: 1, frogs: 1 };      // (these may sound under a bird; two birds wait for each other)
  var ctx = null, out = null, bufs = {}, asked = {}, beds = {}, want = false, back = 0, busy = 0, skyNow = '', skyAt = 0;

  // the arc of the year: quiet after the fall, fullest at the house, enclosed at the end
  function pacing(d) { return d <= 21 ? 0.3 + 0.7 * (d - 1) / 20 : d <= 120 ? 1 : d <= 230 ? 1.35 : d <= 320 ? 1 : d <= 365 ? 0.75 : 0.6; }
  function bedOf(d) { return d <= 21 ? 0.7 + 0.3 * (d - 1) / 20 : d <= 230 ? 1 : d <= 320 ? 0.95 : d <= 365 ? 0.85 : 0.75; }

  function load(name, then) {
    if (asked[name]) return; asked[name] = 1;
    fetch('sound/' + name + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); })
      .then(function (b) { bufs[name] = b; if (then) then(b); }, function () { setTimeout(function () { asked[name] = 0; }, 20000); });
  }
  function loop(name, b) {       // its end laid over its start, so it goes round without a seam
    var s = ctx.createBufferSource(), g = ctx.createGain(), x = Math.floor(X * b.sampleRate), n = b.length - x - Math.floor(0.1 * b.sampleRate);
    for (var c = 0; c < b.numberOfChannels; c++) { var d = b.getChannelData(c);
      for (var i = 0; i < x; i++) d[i] = d[i] * Math.sqrt(i / x) + d[n + i] * Math.sqrt(1 - i / x); }
    s.buffer = b; s.loop = true; s.loopEnd = n / b.sampleRate; g.gain.value = 0; s.connect(g); g.connect(out); s.start();
    beds[name] = { g: g, v: 0 };
  }
  function set(name, v, slow) {
    var B = beds[name];
    if (!B) { if (v > 0.01) load(name, function (b) { loop(name, b); }); return; }
    if (Math.abs(v - B.v) > 0.004) { B.v = v; B.g.gain.setTargetAtTime(v, ctx.currentTime, slow || 0.8); }
  }
  function one(name, v, rate) {
    var b = bufs[name]; if (!b) return 0;
    var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; if (rate) s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(out); s.start();
    return b.duration;
  }
  function on() { return want && ctx && ctx.state === 'running' && !document.hidden; }

  function beat() {
    if (!on() || !P) return;
    var now = performance.now() / 1000, falling = fall.started && !fall.done, d = Math.max(1, Math.min(DAYS, Math.floor(T)));
    if (!fall.started) for (var k in FALL) load(FALL[k][0]);
    if (falling) { back = now; ['bed_clear', 'bed_fog', 'bed_rain', 'wind'].forEach(function (n) { set(n, 0, 0.3); }); return; }
    var sky = skyOf(d); if (sky !== skyNow) { skyNow = sky; skyAt = now; }
    if (now - skyAt > 0.5 || !skyAt) {                     // (a quick scroll passes over many weathers: only the one it rests on)
      var rise = back ? Math.min(1, (now - back) / 9) : 1, v = BED * bedOf(d) * rise * rise;      // after the crash, slowly
      ['clear', 'fog', 'rain'].forEach(function (s) { set('bed_' + s, s === sky ? v : 0); });
      set('wind', windyOf(d) ? WIND * bedOf(d) * rise * rise : 0);
    }
    var level = pacing(d), far = Math.min(1, 0.75 + 0.25 * level), here = null;
    CALLS.forEach(function (c) {
      var ok = open(c.f + '.ogg', c.g, d);
      if (ok && c.w) { here = here || (fall.done ? loopsFor(d) : []); ok = here.some(function (l) { return l.id.indexOf(c.w) === 0; }); }
      if (!ok) { c.at = 0; return; }
      load(c.f);
      if (!c.at) { c.at = now + (back && now - back < 9 ? 6 : 1.5) + Math.random() * c.lo * 0.6 / level; return; }
      if (now < c.at || !bufs[c.f]) return;
      if (!WATER[c.f]) { if (now < busy) { c.at = busy + Math.random() * 3; return; } }
      var len = one(c.f, c.v * far); if (!WATER[c.f]) busy = now + len + 1.5;
      c.at = now + len + (c.lo + Math.random() * (c.hi - c.lo)) * 0.5 / level;
    });
  }
  window.logSound = { fall: function (i) { if (on() && FALL[i]) one.apply(null, FALL[i]); } };      // one of the fall's, at its picture

  function label() {
    var s = want ? 'Sound: on' : 'Sound: off';
    btn.title = s; btn.setAttribute('aria-label', s); btn.setAttribute('aria-pressed', want ? 'true' : 'false');
  }
  function start() {
    if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = 1.5; out.connect(ctx.destination); setInterval(beat, 250); }
    ctx.resume().then(beat, function () {});
  }
  function stop() { if (ctx) ctx.suspend(); }
  btn.addEventListener('click', function () {
    want = !want; label(); try { localStorage.setItem(KEY, want ? '1' : '0'); } catch (e) {}
    if (want) start(); else stop();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (want && ctx) start(); });   // (quiet while it isn't looked at)
  try { want = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (want) {                    // left on last time: it can only start at a touch
    var first = function (e) {
      removeEventListener('click', first, true); removeEventListener('keydown', first, true);
      if (want && !btn.contains(e.target)) start();
    };
    addEventListener('click', first, true); addEventListener('keydown', first, true);
  }
  btn.hidden = false; label();
})();
