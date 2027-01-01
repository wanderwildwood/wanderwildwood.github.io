/* The shore across the whole screen, and the shell.

   One breath of Settle's sea, painted by the app's own code: a hundred pictures a tenth of a second apart, ten to
   a row, in a wide set and a tall one, each in color and in gray. Every pixel of the drawing covers the same whole
   number of the screen's own pixels, so it stays sharp; what does not fit is left off at the sides and the top.

   REACH is the row the water has come down to at each of those moments: the shell opens on bare sand and shuts
   before the water is over it. */
(function () {
  var SETS = {
    wide: { w: 400, h: 225, reach: [0,0,0,0,3,15,26,37,47,58,67,76,87,95,104,112,120,128,136,144,150,156,163,169,175,181,186,191,195,199,203,207,210,215,217,219,221,223,224,224,224,224,224,224,224,222,221,219,216,214,210,206,202,198,193,189,185,178,174,168,163,157,151,145,139,132,126,120,113,107,101,94,87,81,74,68,62,56,50,43,38,33,27,21,16,11,6,2,0,0,0,0,0,0,0,0,0,0,0,0] },
    tall: { w: 132, h: 286, reach: [0,0,0,0,7,22,36,49,62,75,87,99,111,122,133,144,154,164,173,182,191,199,207,215,221,229,236,242,248,253,259,264,268,272,277,279,282,284,285,285,285,285,285,285,285,283,280,277,274,270,266,261,256,250,246,239,234,227,220,213,207,199,191,184,175,168,160,151,143,134,126,117,109,100,93,85,77,69,62,55,48,40,34,27,21,15,9,4,0,0,0,0,0,0,0,0,0,0,0,0] }
  };
  var SHELL = 25, POSES = 7;
  var root = document.documentElement, cv = document.getElementById('shore'), ctx = cv.getContext('2d');
  var card = document.getElementById('card'), shell = document.getElementById('shell'), display = document.getElementById('display');
  var set, px, top, sheet, last = -1, pose = 0, size = 2, mid = 0, t0 = performance.now();

  function gray() { return root.getAttribute('data-tone') === 'gray'; }

  function load() {
    var s = new Image(), name = set === SETS.tall ? 'tall' : 'wide';
    s.onload = function () { if (s === want) { sheet = s; last = -1; } };      // the old picture stays until the new one is here
    want = s; s.src = name + (gray() ? '' : '-color') + '.webp';
  }
  var want;
  window.settleClock = t0;      // (the sound keeps time with the picture by it)

  function lay() {
    var d = window.devicePixelRatio || 1, vw = innerWidth, vh = innerHeight, was = set;
    set = vw / vh < 0.62 ? SETS.tall : SETS.wide;
    px = Math.ceil(Math.max(vw * d / set.w, vh * d / set.h) - 0.02) / d;
    if (cv.width !== set.w || cv.height !== set.h) { cv.width = set.w; cv.height = set.h; sheet = null; }
    cv.style.width = set.w * px + 'px'; cv.style.height = set.h * px + 'px';
    var left = Math.round((vw - set.w * px) / 2 * d) / d; top = Math.round((vh - set.h * px) * d) / d;
    cv.style.left = left + 'px'; cv.style.top = top + 'px';
    if (set !== was) load();
    place();
  }

  /* in the card's corner, small; on the beach, at the drawing's own size and on its grid, its middle in the same place */
  var spot = null;
  function place() {
    var open = !card.hidden, d = window.devicePixelRatio || 1;
    if (open) { var r = card.getBoundingClientRect(); spot = { x: innerWidth - r.right + 42, y: innerHeight - r.bottom + 40 }; }
    size = open ? Math.max(1, Math.round(2 * d)) / d : px;
    var w = SHELL * size, x = innerWidth - spot.x - w / 2, y = innerHeight - spot.y - w / 2;
    if (!open) {
      x = Math.min(x, innerWidth - w - 12); y = Math.min(y, innerHeight - w - 12);
      var l = parseFloat(cv.style.left); x = l + Math.round((x - l) / px) * px; y = top + Math.round((y - top) / px) * px;
    }
    mid = Math.round((y + w - top) / px);                                       // the row its lower edge lies on
    shell.style.width = shell.style.height = w + 'px';
    shell.style.left = x + 'px'; shell.style.top = y + 'px';
    shell.style.backgroundSize = SHELL * POSES * size + 'px ' + w + 'px';
    show();
  }
  function show() { shell.style.backgroundPosition = -pose * SHELL * size + 'px 0'; }

  function frame() {
    if (!document.hidden && sheet) {
      var n = Math.floor((performance.now() - t0) / 100) % 100;
      if (n !== last) {
        last = n;
        ctx.drawImage(sheet, (n % 10) * set.w, Math.floor(n / 10) * set.h, set.w, set.h, 0, 0, set.w, set.h);
        var row = mid - SHELL, soon = set.reach[(n + 7) % 100] > row, over = set.reach[n] > row + SHELL / 2;
        var next = soon || set.reach[n] > row ? Math.max(0, pose - 1) : Math.min(POSES - 1, pose + (n % 2));
        if (next !== pose) { pose = next; show(); }
        shell.style.opacity = card.hidden && over ? 0.45 : 1;                   // under the water, on the beach
      }
    }
    requestAnimationFrame(frame);
  }

  function put(open) {
    card.hidden = !open;
    shell.setAttribute('aria-expanded', open);
    shell.title = open ? 'Put the card away' : 'Bring the card back';
    shell.setAttribute('aria-label', shell.title);
    last = -1; place();
  }
  shell.addEventListener('click', function () { put(card.hidden); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { put(false); shell.focus(); } });

  function label() { display.textContent = gray() ? 'Color' : 'Gray'; display.title = gray() ? 'Show it in color' : 'Show it in gray';
    document.querySelector('meta[name="theme-color"]').content = gray() ? '#999999' : '#849c9e'; }
  display.addEventListener('click', function () {
    var g = !gray();
    if (g) root.setAttribute('data-tone', 'gray'); else root.removeAttribute('data-tone');
    try { localStorage.setItem('ww-display', g ? 'eink' : 'color'); } catch (e) {}
    label(); load();
  });

  label(); lay(); frame();
  addEventListener('resize', lay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
