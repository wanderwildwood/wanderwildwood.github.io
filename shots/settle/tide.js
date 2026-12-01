/* Settle's tide, drawn the way the app draws it: a small picture in whole pixels, the sea coming from the top.
   Four seconds up the shore, six drawing back, as the app breathes. A stand-in drawing until the app's own art
   is made. With prefers-reduced-motion it is two stills that change at the turn of the breath, which is also
   what the e-ink phone shows.

   settleTide(canvas, { low: 0.24, high: 0.62 })   the edge's place, as a share of the height, out and in.
   The colors come from the canvas's CSS: --sand --wet --rim --sea --deep --fleck --foam (hex). */
function settleTide(cv, o) {
  o = o || {};
  var ctx = cv.getContext('2d');
  var IN = 4000, OUT = 6000, CYCLE = IN + OUT, TICK = 125;
  var low = o.low == null ? 0.24 : o.low, high = o.high == null ? 0.62 : o.high;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAMES = ['sand', 'wet', 'rim', 'sea', 'deep', 'fleck', 'foam'], c = {}, img = null, last = -1, t0 = performance.now();

  function colors() {
    var cs = getComputedStyle(cv);
    NAMES.forEach(function (n) {
      var h = (cs.getPropertyValue('--' + n) || '').trim().replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var v = parseInt(h || '808080', 16);
      c[n] = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    });
    last = -1;
  }
  function hash(x, y) {
    var h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  /* how far up the shore the sea is: 0 drawn back, 1 all the way in */
  function reach(t) {
    var k = t % CYCLE;
    if (still) return k < IN ? 1 : 0;
    return k < IN ? 0.5 - 0.5 * Math.cos(Math.PI * k / IN) : 0.5 + 0.5 * Math.cos(Math.PI * (k - IN) / OUT);
  }
  /* the edge is scalloped: lobes of foam reaching down the shore, a slow swell along it */
  function lobe(x) { return Math.round(3 * Math.abs(Math.sin(x / 11 + 0.6)) + 2 * Math.sin(x / 37)); }

  function draw(t) {
    var W = cv.width, H = cv.height;
    if (!img || img.width !== W || img.height !== H) img = ctx.createImageData(W, H);
    var d = img.data, edge = Math.round(H * (low + (high - low) * reach(t))), mark = Math.round(H * high);
    for (var x = 0; x < W; x++) {
      var l = lobe(x), e = edge + l, wetTo = mark + l + 3;
      for (var y = 0; y < H; y++) {
        var k, back = e - y;                                   // pixels behind the edge, toward the sea
        if (back > 2) {
          k = back > 46 ? c.deep : c.sea;
          if (back < 16 && hash(x, back) < (1 - back / 16) * 0.5) k = c.foam;            // torn foam behind the rim
          else if (back % 9 === 4 && hash(x >> 2, back) < 0.4) k = c.fleck;               // the water, in dashes
        } else if (back > 0) k = c.foam;                       // the bright rim
        else if (back === 0) k = c.rim;                        // its shadow on the sand
        else if (y <= wetTo) k = c.wet;                        // sand the sea has just covered
        else k = hash(x, y) < 0.03 ? c.wet : c.sand;           // dry sand, a few grains
        var i = (y * W + x) * 4;
        d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function frame() {
    if (!document.hidden) {
      var t = performance.now() - t0, tick = still ? (t % CYCLE < IN ? 0 : 1) : Math.floor(t / TICK);
      if (tick !== last) { last = tick; draw(t); }
    }
    requestAnimationFrame(frame);
  }
  colors();
  new MutationObserver(colors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', colors);
  }
  frame();
  return { redraw: function () { last = -1; } };
}
