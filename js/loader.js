/* =========================================================
   Launch splash + media warm-up.

   Shows a brief branded overlay on page load, preloads the
   images already in the page (hero, cover, work thumbnails —
   whatever is on THIS page), then fades out. It never blocks
   the visitor: a hard cap guarantees the splash always clears,
   even on a slow connection or if something fails to load.

   Loaded from <head> so the overlay exists before first paint
   (no flash of unstyled content). Styles live in css/style.css
   under "LAUNCH SPLASH".
   ========================================================= */
(function () {
  'use strict';

  var MIN_SHOW = 350;   // ms — floor so a fast load doesn't just blink
  var MAX_WAIT = 2500;  // ms — ceiling so we never trap the visitor
  var MAX_IMGS = 14;    // only warm the first N images, not a whole gallery
  var start = Date.now();

  var root = document.documentElement;
  root.classList.add('is-loading');

  var el = document.createElement('div');
  el.id = 'site-loader';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', 'Loading');
  el.innerHTML =
    '<div class="site-loader__inner">' +
      '<div class="site-loader__mark">EVAN LAM</div>' +
      '<div class="site-loader__bar"><span></span></div>' +
    '</div>';
  (document.body || root).appendChild(el);

  var done = false;
  function hide() {
    if (done) return;
    done = true;
    var wait = Math.max(0, MIN_SHOW - (Date.now() - start));
    setTimeout(function () {
      el.classList.add('is-done');
      root.classList.remove('is-loading');
      // remove after the fade so it can't intercept clicks
      setTimeout(function () { if (el.parentNode) el.remove(); }, 550);
    }, wait);
  }

  function run() {
    var bar = el.querySelector('.site-loader__bar span');

    // Wait on the page's own images (never a second copy of them): whatever is
    // on the first screens, i.e. everything not marked lazy, plus the first
    // process photos. main.js keeps loading the rest after the splash clears.
    var imgs = [].slice.call(document.querySelectorAll('img')).filter(function (i) {
      return i.getAttribute('src') && i.getAttribute('aria-hidden') !== 'true' && !i.closest('.lightbox');
    });
    var eager = imgs.filter(function (i) { return i.loading !== 'lazy'; });
    var first = [].slice.call(document.querySelectorAll('.pile-card img, .story-shot img')).slice(0, 3);
    first.forEach(function (i) { i.loading = 'eager'; });
    var wait = eager.concat(first).slice(0, MAX_IMGS);

    var total = wait.length || 1, loaded = 0;
    Promise.all(wait.map(function (im) {
      return new Promise(function (res) {
        function ok() {
          loaded++;
          if (bar) bar.style.width = Math.min(100, Math.round(loaded / total * 100)) + '%';
          res();
        }
        if (im.complete) return ok();
        im.addEventListener('load', ok, { once: true });
        im.addEventListener('error', ok, { once: true });
      });
    })).then(hide);
    setTimeout(hide, MAX_WAIT); // hard cap — always clears the splash
  }

  // main.js places the project media on DOMContentLoaded too, so let it finish
  // before collecting images.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); });
  } else {
    run();
  }
})();
