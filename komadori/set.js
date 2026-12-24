// The parts of komadori's page that move by hand: a small set to shoot a film on, a film run by
// scrolling, and the masks. Nothing here is stored or sent; a film shot here lasts as long as the page.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 192, H = 108, FLOOR = 92, MOST = 60;

  /* ---- the set ---- */
  var box = $('rig-box'), view = $('view'), g = view.getContext('2d'), robin = new Image();
  var POSES = ['Standing', 'Tail up', 'Looking at you', 'Looking back', 'Singing', 'Mid-hop'];
  var START = { x: 146, y: FLOOR - 26 }, END = { x: 26, y: FLOOR - 40 }, HOP = 12;
  var bird = { x: START.x, y: START.y, p: 0 }, film = [], fps = 12, twos = false, lock = true, onion = 1, path = true;
  var playing = null, demo = null, beat = -1;

  function px(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function scene(c) {
    px(c, '#b7bda8', 0, 0, W, H);
    px(c, '#c2c7b3', 0, 0, W, 30);
    for (var r = -9; r <= 9; r++) { var w = Math.round(Math.sqrt(90 - r * r)); px(c, '#e9e2cc', 44 - w, 24 + r, w * 2, 1); }
    for (var x = 0; x < W; x += 2) {
      var a = Math.round(13 * Math.sin(x / 31 + 1) + 5 * Math.sin(x / 11)); px(c, '#9ca78f', x, 66 - a, 2, 40 + a);
      var b = Math.round(7 * Math.sin(x / 23 + 4) + 3 * Math.sin(x / 7)); px(c, '#849079', x, 80 - b, 2, 30 + b);
    }
    px(c, '#5f6b56', 0, FLOOR, W, H - FLOOR); px(c, '#6f7c64', 0, FLOOR, W, 2);
    [[8, 97], [71, 101], [103, 96], [126, 103], [168, 98]].forEach(function (d) { px(c, '#4f5a48', d[0], d[1], 7, 1); });
    px(c, '#6a675f', 25, 81, 34, 12); px(c, '#7d796f', 28, 78, 28, 4); px(c, '#8f8b80', 30, 78, 20, 1); px(c, '#545149', 25, 91, 34, 2);
    [[178, 30], [182, 40], [186, 26], [8, 24], [12, 33]].forEach(function (q) { px(c, '#55614b', q[0], FLOOR - q[1], 1, q[1]); px(c, '#7a5740', q[0] - 1, FLOOR - q[1], 3, 7); });
  }
  function put(c, f, alpha) { c.globalAlpha = alpha; c.drawImage(robin, f.p * 32, 0, 32, 32, Math.round(f.x), Math.round(f.y), 32, 32); c.globalAlpha = 1; }
  function shot(c, f) {      // one frame as it was exposed
    scene(c); put(c, f, 1);
    if (f.ev) px(c, f.ev < 0 ? 'rgba(20,18,14,' + (-f.ev * 0.3) + ')' : 'rgba(255,250,232,' + (f.ev * 0.32) + ')', 0, 0, W, H);
  }
  function tick(i) { var t = i / (HOP - 1); return { x: START.x + (END.x - START.x) * t, y: START.y + (END.y - START.y) * t - 46 * 4 * t * (1 - t) }; }
  function live() {
    if (playing) return;
    scene(g); put(g, bird, 1);
    for (var k = onion; k >= 1; k--) if (film[film.length - k]) put(g, film[film.length - k], [0, 0.42, 0.25, 0.14][k]);
    if (path) for (var i = 0; i < HOP; i++) {
      var t = tick(i), on = i === film.length, z = on ? 5 : 3;
      px(g, '#1b1b1a', Math.round(t.x) + 15 - (z >> 1), Math.round(t.y) + 15 - (z >> 1), z + 2, z + 2);
      px(g, on ? '#e08a55' : '#e8e6e1', Math.round(t.x) + 16 - (z >> 1), Math.round(t.y) + 16 - (z >> 1), z, z);
    }
  }
  function beats() { return film.reduce(function (n, f) { return n + f.h; }, 0); }
  function length() { return film.length + (film.length === 1 ? ' frame' : ' frames') + ' · ' + (beats() / fps).toFixed(1) + ' s at ' + fps + ' fps'; }
  function say(t) { $('say').textContent = t; }

  function thumb(f, i) {
    var b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span');
    b.type = 'button'; c.width = W; c.height = H; shot(c.getContext('2d'), f);
    s.innerHTML = '<span>' + (i + 1) + '</span><span>×' + f.h + '</span>';
    b.setAttribute('aria-label', 'Frame ' + (i + 1) + ', held ' + f.h + '. Press to hold it longer');
    b.appendChild(c); b.appendChild(s);
    b.onclick = function () {
      f.h = f.h % 4 + 1; s.lastChild.textContent = '×' + f.h;
      b.setAttribute('aria-label', 'Frame ' + (i + 1) + ', held ' + f.h + '. Press to hold it longer');
      say('Frame ' + (i + 1) + ' now holds for ' + f.h + (f.h === 1 ? ' beat. ' : ' beats. ') + length() + '.');
      if (playing) { halt(); play(); }
    };
    return b;
  }
  function empty() { $('reel').innerHTML = '<p>No frames yet. They collect here; tap one to hold it longer.</p>'; }
  function buttons() {
    $('b-play').disabled = film.length < 2; $('b-undo').disabled = !film.length; $('b-gif').disabled = film.length < 2;
    $('b-play').textContent = playing ? 'Stop' : 'Play';
  }

  function shoot() {
    halt();
    if (film.length >= MOST) { say('Sixty frames is all this little set holds. komadori itself has no such limit.'); return; }
    var ev = lock ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.3 + 0.7 * Math.random());
    var f = { x: Math.round(bird.x), y: Math.round(bird.y), p: bird.p, h: twos ? 2 : 1, ev: ev }, last = film[film.length - 1];
    film.push(f);
    var reel = $('reel'); if (film.length === 1) reel.innerHTML = '';
    reel.appendChild(thumb(f, film.length - 1)); reel.scrollLeft = reel.scrollWidth;
    var same = last && last.x === f.x && last.y === f.y && last.p === f.p;
    var far = last && Math.hypot(last.x - f.x, last.y - f.y) > 30;
    say(length() + '. ' + (!lock ? 'Shot unlocked, so this frame came out ' + (ev < 0 ? 'darker' : 'brighter') + '. Play will flicker.'
      : film.length === 1 ? 'Now move the robin a little, and shoot again.'
      : same ? 'The robin has not moved, so it will rest there.'
      : far ? 'A wide gap: that will be quick.'
      : film.length === 6 ? 'Press Play whenever you like.' : ''));
    if (!still) { px(g, '#1b1b1a', 0, 0, W, H); setTimeout(live, 60); } else live();
    buttons();
  }
  function halt() { if (playing) { clearInterval(playing); playing = null; mark(-1); buttons(); live(); } }
  function mark(i) { [].forEach.call($('reel').children, function (b, j) { b.classList.toggle('at', j === i); }); }
  function order() { var o = []; film.forEach(function (f, i) { for (var k = 0; k < f.h; k++) o.push(i); }); return o; }
  function play() {
    stopDemo(); if (film.length < 2) return;
    var o = order(); beat = -1;
    function step() { beat = (beat + 1) % o.length; shot(g, film[o[beat]]); mark(o[beat]); }
    playing = setInterval(step, 1000 / fps); step(); buttons(); say(length() + ', in a loop. The shutter stops it and takes a frame.');
  }

  /* A hop, shot by itself: crouch, spring, twelve ticks across, a rest, and a word about it. */
  function script() {
    var a = [{ x: START.x, y: START.y, p: 0, h: 2 }, { x: START.x, y: START.y, p: 1, h: 3 }];
    for (var i = 1; i < HOP - 1; i++) { var t = tick(i); a.push({ x: t.x, y: t.y, p: 5, h: 1 }); }
    return a.concat([{ x: END.x, y: END.y, p: 0, h: 2 }, { x: END.x, y: END.y, p: 1, h: 2 }, { x: END.x, y: END.y, p: 2, h: 4 }, { x: END.x, y: END.y, p: 4, h: 4 }]);
  }
  function stopDemo() { if (demo) { clearInterval(demo); demo = null; $('b-demo').textContent = 'Shoot one for me'; } }
  function runDemo() {
    if (demo) { stopDemo(); return; }
    if (film.length && !runDemo.sure) { runDemo.sure = true; say('That replaces the film you have. Press again to go ahead.'); return; }
    runDemo.sure = false; halt(); film = []; empty();
    var a = script(), i = 0;
    function one() {
      var f = a[i++]; bird = { x: f.x, y: f.y, p: f.p }; pose(f.p); shoot();
      film[film.length - 1].h = f.h; $('reel').lastChild.querySelector('span span:last-child').textContent = '×' + f.h;
      if (i === a.length) { stopDemo(); if (!still) setTimeout(function () { if (!playing) play(); }, 350); else say(length() + '. Press Play to see it.'); }
    }
    if (still) { while (i < a.length) one(); return; }
    demo = setInterval(one, 240); $('b-demo').textContent = 'Stop'; one();
  }

  function pose(p) { bird.p = p; [].forEach.call($('poses').children, function (b, i) { b.setAttribute('aria-pressed', i === p); }); live(); }
  function move(x, y) { bird.x = Math.max(-4, Math.min(W - 28, x)); bird.y = Math.max(-4, Math.min(H - 27, y)); live(); }

  function at(e) { var r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function onBird(q) { return q.x > bird.x - 6 && q.x < bird.x + 38 && q.y > bird.y - 6 && q.y < bird.y + 38; }
  var grip = null;
  // A finger on the robin moves the robin; a finger anywhere else still scrolls the page.
  view.addEventListener('touchstart', function (e) { if (onBird(at(e.touches[0]))) e.preventDefault(); }, { passive: false });
  view.addEventListener('pointerdown', function (e) {
    var q = at(e); halt(); stopDemo(); if (!onBird(q)) return;
    grip = { x: q.x - bird.x, y: q.y - bird.y }; view.setPointerCapture(e.pointerId); view.classList.add('held');
  });
  view.addEventListener('pointermove', function (e) { if (grip) { var q = at(e); move(q.x - grip.x, q.y - grip.y); } });
  function drop() {
    if (!grip) return; grip = null; view.classList.remove('held');
    if (path && film.length < HOP) { var t = tick(film.length); if (Math.hypot(t.x - bird.x, t.y - bird.y) < 6) move(t.x, t.y); }
  }
  view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
  view.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (d) { halt(); stopDemo(); move(bird.x + d[0], bird.y + d[1]); }
    else if (e.key === ' ' || e.key === 'Enter') { stopDemo(); if (!e.repeat) shoot(); } else return;
    e.preventDefault();
  });

  $('b-shoot').onclick = function () { stopDemo(); runDemo.sure = false; shoot(); };
  $('b-play').onclick = function () { if (playing) halt(); else play(); };
  $('b-undo').onclick = function () { halt(); stopDemo(); film.pop(); $('reel').removeChild($('reel').lastChild); if (!film.length) empty(); say(film.length ? 'Took back a frame. ' + length() + '.' : 'Back to an empty film.'); live(); buttons(); };
  $('b-lock').onclick = function () { lock = !lock; this.setAttribute('aria-pressed', lock); this.textContent = lock ? 'Lock · on' : 'Lock'; say(lock ? 'Locked: every frame from here is exposed the same.' : 'Unlocked: the camera now decides afresh for every frame. Shoot a few and play them.'); };
  $('b-onion').onclick = function () { onion = (onion + 1) % 4; this.setAttribute('aria-pressed', onion > 0); this.textContent = onion ? 'Onion ' + onion : 'Onion off'; live(); };
  $('b-twos').onclick = function () { twos = !twos; this.setAttribute('aria-pressed', twos); say(twos ? 'New frames hold two beats: half the frames for the same length.' : 'New frames hold one beat.'); };
  $('b-path').onclick = function () { path = !path; this.setAttribute('aria-pressed', path); live(); };
  $('b-demo').onclick = runDemo;
  document.querySelectorAll('[data-fps]').forEach(function (b) {
    b.onclick = function () {
      fps = +b.dataset.fps; document.querySelectorAll('[data-fps]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      if (playing) { halt(); play(); } else if (film.length) say(length() + '.');
    };
  });

  /* ---- keep it: a GIF, made here ---- */
  function lzw(min, data) {
    var out = [], cur = 0, bits = 0, clear = 1 << min, size, next, dict;
    function emit(c) { cur |= c << bits; bits += size; while (bits >= 8) { out.push(cur & 255); cur >>>= 8; bits -= 8; } }
    function reset() { dict = new Map(); size = min + 1; next = clear + 2; }
    reset(); emit(clear);
    var p = data[0];
    for (var i = 1; i < data.length; i++) {
      var k = p << 8 | data[i];
      if (dict.has(k)) { p = dict.get(k); continue; }
      emit(p);
      if (next < 4096) { dict.set(k, next); if (next === 1 << size) size++; next++; } else { emit(clear); reset(); }
      p = data[i];
    }
    emit(p); emit(clear + 1); if (bits) out.push(cur & 255);
    return out;
  }
  function gif() {
    var Z = 3, w = W * Z, h = H * Z, c = document.createElement('canvas'), x, parts = [];
    c.width = W; c.height = H; x = c.getContext('2d', { willReadFrequently: true });
    function two(n) { return [n & 255, n >> 8]; }
    parts.push(new Uint8Array([71, 73, 70, 56, 57, 97].concat(two(w), two(h), [0x70, 0, 0, 33, 255, 11], [].map.call('NETSCAPE2.0', function (s) { return s.charCodeAt(0); }), [3, 1, 0, 0, 0])));
    film.forEach(function (f) {
      shot(x, f);
      var d = x.getImageData(0, 0, W, H).data, pal = [], seen = {}, small = new Uint8Array(W * H), big = new Uint8Array(w * h), i, y;
      for (i = 0; i < W * H; i++) { var key = d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]; if (!(key in seen)) { seen[key] = Math.min(pal.length, 255); if (pal.length < 256) pal.push(key); } small[i] = seen[key]; }
      for (y = 0; y < h; y++) for (i = 0; i < w; i++) big[y * w + i] = small[(y / Z | 0) * W + (i / Z | 0)];
      var n = 2; while (1 << n < pal.length) n++;
      var table = []; for (i = 0; i < 1 << n; i++) { var q = pal[i] || 0; table.push(q >> 16, q >> 8 & 255, q & 255); }
      parts.push(new Uint8Array([33, 249, 4, 4].concat(two(Math.round(100 * f.h / fps)), [0, 0, 44, 0, 0, 0, 0], two(w), two(h), [0x80 | n - 1], table, [n])));
      var z = lzw(n, big), blocks = [];
      for (i = 0; i < z.length; i += 255) { var part = z.slice(i, i + 255); blocks.push(part.length); for (y = 0; y < part.length; y++) blocks.push(part[y]); }
      blocks.push(0); parts.push(new Uint8Array(blocks));
    });
    parts.push(new Uint8Array([59]));
    return new Blob(parts, { type: 'image/gif' });
  }
  $('b-gif').onclick = function () {
    var u = URL.createObjectURL(gif()), a = document.createElement('a');
    a.href = u; a.download = 'robin.gif'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 9000);
    say('Your film is saved as robin.gif. It was made in this browser and sent nowhere.');
  };

  robin.onload = function () {
    POSES.forEach(function (n, i) {
      var b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n);
      c.width = c.height = 32; c.getContext('2d').drawImage(robin, i * 32, 0, 32, 32, 0, 0, 32, 32); b.appendChild(c);
      b.onclick = function () { halt(); stopDemo(); pose(i); }; $('poses').appendChild(b);
    });
    box.hidden = false; empty(); pose(0);
  };
  robin.src = 'robin.png';

  /* ---- the back cover shows what was shot ---- */
  var scr = $('screening'), cover = $('get'), icon = cover.querySelector('img'), reelTimer = null;
  function screen(on) {
    clearTimeout(reelTimer);
    if (!on) return;
    var has = film.length > 1; scr.hidden = $('credit').hidden = !has; icon.hidden = has;
    if (!has) return;
    $('credit').textContent = 'Your film: ' + length() + '.';
    var c = scr.getContext('2d'), i = 0;
    (function next() { var f = film[i % film.length]; if (!f) return; shot(c, f); i++; if (!still) reelTimer = setTimeout(next, 1000 * f.h / fps); })();
  }

  /* ---- a film run by scrolling ---- */
  var run = $('run'), N = 24, frame = run.querySelector('.frame'), cells = run.querySelector('.cells'), read = run.querySelector('.read'), now = -1;
  function spot(i) { return (i % 4) * 100 / 3 + '% ' + (i / 4 | 0) * 20 + '%'; }
  for (var i = 0; i < N; i++) { var cell = document.createElement('i'); cell.style.backgroundPosition = spot(i); cells.appendChild(cell); }
  function roll() {
    var r = run.getBoundingClientRect(), t = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))), n = Math.min(N - 1, Math.floor(t * N));
    if (n === now) return; now = n;
    frame.style.backgroundPosition = spot(n); cells.style.transform = 'translateX(' + (-(n * 92) - 44) + 'px)';
    read.textContent = 'Frame ' + (n + 1) + ' of ' + N;
  }
  addEventListener('scroll', roll, { passive: true }); addEventListener('resize', roll); roll();

  /* ---- the masks ---- */
  var mask = $('mask'), hole = mask.querySelector('i'), pick = mask.querySelector('.pick'), base = 440 / 248;
  [['16:9', 16 / 9], ['1.85', 1.85], ['2.39:1', 2.39], ['4:3', 4 / 3], ['4:5', 0.8], ['9:16', 9 / 16], ['Square', 1]].forEach(function (a) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.setAttribute('aria-pressed', a[0] === '2.39:1');
    b.onclick = function () {
      hole.style.width = Math.min(100, 100 * a[1] / base) + '%'; hole.style.height = Math.min(100, 100 * base / a[1]) + '%';
      [].forEach.call(pick.children, function (o) { o.setAttribute('aria-pressed', o === b); });
    };
    pick.appendChild(b);
  });

  /* The bear's sheet is fetched when it is nearly wanted. */
  function bear() { document.documentElement.style.setProperty('--bear', 'url(' + new URL('bear.webp', location.href).href + ')'); }
  if ('IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { bear(); near.disconnect(); } }, { rootMargin: '900px 0px' });
    near.observe(run); near.observe(mask);
    new IntersectionObserver(function (es) { screen(es[0].isIntersecting); }).observe(cover);
    new IntersectionObserver(function (es) { if (!es[0].isIntersecting) { halt(); stopDemo(); } }).observe(box);
  } else bear();
})();
