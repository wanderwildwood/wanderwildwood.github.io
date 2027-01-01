/* Settle's tide on its card: one breath of the shore as the app itself draws it, wide and low. The app made
   the hundred pictures (a tenth of a second apart, ten to a row in tide-frames.png); this shows them in turn,
   four seconds up the sand and six drawing back, for as long as the page is open. It moves the same for everyone.

   The app draws it in color and in gray; the page's color button chooses which is shown.

   settleTide(canvas, 'shots/settle/tide-frames-color.png', 'shots/settle/tide-frames.png') */
function settleTide(cv, color, gray) {
  var ctx = cv.getContext('2d'), W = cv.width, H = cv.height, COLS = 10, FRAMES = 100, TICK = 100;
  var sheet = new Image(), last = -1, t0 = performance.now();
  ctx.imageSmoothingEnabled = false;
  function frame() {
    if (!document.hidden && sheet.complete && sheet.naturalWidth) {
      var n = Math.floor((performance.now() - t0) / TICK) % FRAMES;
      if (n !== last) { last = n; ctx.drawImage(sheet, (n % COLS) * W, Math.floor(n / COLS) * H, W, H, 0, 0, W, H); }
    }
    requestAnimationFrame(frame);
  }
  function tone() { last = -1; sheet.src = gray && document.documentElement.getAttribute('data-tone') === 'gray' ? gray : color; }
  document.addEventListener('ww-tone', tone);
  tone();
  frame();
}
