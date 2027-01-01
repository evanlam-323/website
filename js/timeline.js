/* =========================================================
   TIMELINE (timeline.html)
   The page is a plain list of projects in the HTML. When there is room
   and motion is allowed, this turns the list into a pinned orange monitor:
   one glowing strand runs through the years. Each project grows out of it
   as you scroll in, and folds back into it as you scroll on. The last item is the future, so it branches every way.
   Position -1 is the opening: loose threads that pull together into one.
   On arrival the picture flies back through the years (no photos) to get there.
   Each project's extra photos come from js/photos.js.
   To add a project, add an <li class="tl-item"> in timeline.html, oldest
   first; the branches, the year strip and the scroll length all follow.
   ========================================================= */
function startTimeline() {
  'use strict';

  const root = document.querySelector('.tl');
  if (!root) return;

  const crt = root.querySelector('.tl-crt');
  const canvas = root.querySelector('.tl-canvas');
  const g = canvas.getContext('2d');
  const ghost = root.querySelector('.tl-ghost');
  const intro = root.querySelector('.tl-intro');
  const strip = root.querySelector('.tl-strip');
  const items = [...root.querySelectorAll('.tl-item')].map(el => ({
    el,
    pic: el.querySelector('.tl-pic:not(.tl-pic--list)'),
    copy: el.querySelector('.tl-copy'),
    link: el.querySelector('.tl-copy a'),
    year: el.dataset.year,
    title: el.querySelector('h2').textContent,
  }));
  const last = items.length - 1, first = -1;
  root.style.setProperty('--n', items.length);
  const phoneQuery = window.matchMedia('(max-width: 760px)');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  // How far project n is out of the strand, 0 to 1, for a scroll position d away from it.
  const out = d => smooth(((d < 0 ? 0.8 : 0.66) + (d < 0 ? d : -d)) / 0.4);   // arrives early, leaves sooner
  // Its words leave before the next project's arrive in the same corner.
  const words = d => smooth((0.46 - Math.abs(d)) / 0.2);
  // The strand drifts slowly past a project and quicker between two; it never stops or jumps.
  const drift = p => p - 0.5 * Math.sin(2 * Math.PI * p) / (2 * Math.PI);
  const up = n => (n % 2 === 0 ? -1 : 1);      // branches alternate: up, down, up

  let live = false, onScreen = true, frame = 0;
  let pos = first, then = 0, current = null, boot = null, step = 1, top = 0;
  let W, H, cy, nodeX, reach, rise, gap, picW;

  /* ---- year strip: every stop is a button ---- */
  let prevYear = '';
  const ticks = items.map((it, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tl-tick';
    b.setAttribute('aria-label', `${it.title}, ${it.year}`);
    if (it.year !== prevYear && !it.el.hasAttribute('data-no-label')) {
      b.classList.add('is-major');
      b.dataset.label = it.year;
    }
    prevYear = it.year;
    b.addEventListener('click', () => goTo(i));
    strip.appendChild(b);
    // words sit in the half of the screen the branch leaves free
    it.copy.classList.add(up(i) < 0 ? 'is-low' : 'is-high');
    return b;
  });

  const rawPos = () => clamp((window.scrollY - top) / step + first, first, last);
  function goTo(i) {
    window.scrollTo({ top: top + (clamp(i, first, last) - first) * step, behavior: 'smooth' });
  }

  root.querySelector('.tl-start').addEventListener('click', () => goTo(0));

  /* ---- each project's photos, story style ---- */
  const HOLD = 2400, MOST = 6;        // ms per photo, photos per project
  items.forEach(it => {
    const img = it.pic && it.pic.querySelector('img');
    const slug = (it.link.getAttribute('href').match(/^project-(.+)\.html/) || [])[1];
    if (!img || !slug || !window.PHOTOS) return;
    const id = slug === 'first' ? 'kealakehe' : slug;
    const rank = st => (st === 'cover' ? 0 : /^process/.test(st) ? 1 : 2);
    const files = [...new Set(window.PHOTOS
      .filter(p => p.project === id && !p.dir && /\.(jpe?g|png|webp)$/i.test(p.file))
      .sort((a, b) => rank(a.step) - rank(b.step))
      .map(p => p.file))].slice(0, MOST);
    if (files.length < 2) return;
    it.files = files; it.shots = [img]; it.at = 0; it.held = 0;
    it.bars = document.createElement('div');
    it.bars.className = 'tl-bars';
    it.bars.innerHTML = files.map(() => '<i></i>').join('');
    it.pic.appendChild(it.bars);
    it.pic.addEventListener('pointerenter', e => { it.paused = e.pointerType === 'mouse'; });
    it.pic.addEventListener('pointerleave', () => { it.paused = false; });
  });
  function loadShots(it) {            // only once a project is close
    if (!it.files || it.shots.length > 1) return;
    it.files.slice(1).forEach(file => {
      const im = new Image(), m = window.MEDIA && window.MEDIA['images/' + file];
      im.alt = ''; im.decoding = 'async';
      if (/cad/.test(file)) im.className = 'is-cad';
      im.classList.add('is-off');      // wait behind the cover until it's this one's turn
      im.src = m && m.set ? m.set[0][0] : 'images/' + file;
      it.pic.insertBefore(im, it.bars);
      it.shots.push(im);
    });
  }
  function showShot(it, n) {
    it.at = (n + it.shots.length) % it.shots.length;
    it.held = 0;
    it.shots.forEach((im, k) => im.classList.toggle('is-off', k !== it.at));
    [...it.bars.children].forEach((b, k) => b.style.setProperty('--f', k < it.at ? 1 : 0));
  }
  function playShots(dt) {
    items.forEach((it, n) => {
      if (!it.files || boot) return;
      if (Math.abs(n - pos) < 1.5) loadShots(it);
      if (n !== current) { if (it.shots.length > 1 && (it.at || it.held) && Math.abs(n - pos) > 0.8) showShot(it, 0); return; }
      if (it.paused || it.shots.length < 2 || Math.abs(n - pos) > 0.35) return;
      it.held += dt;
      const next = it.shots[(it.at + 1) % it.shots.length];
      it.bars.children[it.at].style.setProperty('--f', clamp(it.held / HOLD));
      if (it.held >= HOLD && next.complete) showShot(it, it.at + 1);
    });
  }

  /* ---- layout: windows shorter than the design shrink the whole picture ---- */
  function measure() {
    if (!live) return;
    const scale = Math.min(1, window.innerHeight / (phoneQuery.matches ? 580 : 560));
    root.style.setProperty('--s', scale);
    W = crt.clientWidth; H = crt.clientHeight;
    const r = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * r; canvas.height = H * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    const phone = phoneQuery.matches;
    cy = H / 2;
    nodeX = W * (phone ? 0.2 : 0.33);          // where the current project sits
    reach = W * (phone ? 0.5 : 0.38);          // how far a branch runs
    rise = H * 0.25 + 4;                       // how far it leaves the strand
    gap = W * (phone ? 1.05 : 0.75);           // distance between projects
    picW = Math.min(W * (phone ? 0.5 : 0.36), (H / 2 - 46) * 4 / 3, 480);
    root.style.setProperty('--pic-w', picW + 'px');
    step = window.innerHeight * 1.15;   // scroll distance per project: bigger is slower
    root.style.height = (window.innerHeight + (last - first) * step) + 'px';
    top = root.getBoundingClientRect().top + window.scrollY;
  }

  /* ---- drawing ---- */
  const wave = (x, t) => Math.sin(x * 0.004 + t * 0.35) * 7 + Math.sin(x * 0.0017 - t * 0.2) * 9;

  function line(pts, width, color) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.lineWidth = width; g.strokeStyle = color; g.stroke();
  }

  function branch(x0, worldX, t, o) {
    if (o.grow <= 0) return;
    for (let f = 0; f < o.threads; f++) {
      const pts = [], side = f - (o.threads - 1) / 2;
      for (let s = 0; s <= 25; s++) {
        const u = o.grow * s / 25;
        pts.push([x0 + o.len * u,
          cy + wave(worldX + o.len * u, t) + o.dir * o.amp * Math.pow(u, 1.75) +
          Math.sin(u * 9 + f * 1.9 + o.seed + t * 1.1) * 5 * u * (1 - u * 0.3) + side * 2.4 * u]);
      }
      if (!f) {
        line(pts, 16, `rgba(234,74,42,${0.07 + 0.1 * o.hot})`);
        line(pts, 7, `rgba(255,106,61,${0.12 + 0.16 * o.hot})`);
      }
      line(pts, f % 3 ? 1.1 : 1.9, `rgba(255,${140 + f * 13},${100 + f * 18},${0.4 + 0.5 * o.hot})`);
    }
  }

  /* ---- the opening flight: big years strung on the strand, from now back to the first ---- */
  const years = [...new Set(items.map(it => +it.year).filter(Boolean))];
  const stops = ['Now'];
  for (let y = Math.max(...years); y >= Math.min(...years); y--) stops.push(String(y));
  // flown: 0 at "Now", 1 at the opening. Everything rides on one distance, so nothing jumps at the end.
  function flight() {
    const phone = phoneQuery.matches, space = W * (phone ? 0.7 : 0.44), from = W * (phone ? 0.5 : 0.4);
    return { space, from, size: Math.min(W * (phone ? 0.24 : 0.155), H * 0.5), whole: W * 1.3 + (stops.length - 1) * space - from };
  }
  function drawYears(t, f, back) {
    const gone = f.whole - back;
    const fade = smooth((0.96 - boot.flown) / 0.2) * mix(1, 0.45, boot.rate - 1);
    if (fade <= 0) return;
    g.font = `400 ${f.size}px Righteous, Archivo, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    stops.forEach((word, k) => {
      const x = f.from + gone - k * f.space;
      if (x < -f.space || x > W + f.space) return;
      const y = cy + f.size * 0.04, blur = boot.speed * 14;      // a short smear while it moves fast
      for (let b = 4; b >= 0; b--) {
        if (b && blur < 1) continue;
        g.fillStyle = `rgba(255,106,61,${(b ? 0.07 : 0.5) * fade})`;
        g.fillText(word, x - b * blur / 2, y);
      }
    });
  }

  function draw(t) {
    const f = boot && flight(), back = f ? f.whole * (1 - boot.flown) : 0;   // px still to fly
    const at = drift(pos) + back / gap;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);

    // chart paper, sliding with the years, and the two limit lines
    const cell = 46, off = ((-at * gap) % cell + cell) % cell;
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,120,80,.09)'; g.beginPath();
    for (let x = off; x < W; x += cell) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = cy % cell; y < H; y += cell) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.setLineDash([12, 9]); g.beginPath();
    for (const y of [cy - H * 0.12, cy + H * 0.12]) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke(); g.setLineDash([]);

    if (f) drawYears(t, f, back);

    // the main strand; it ends where the future begins
    g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
    const nowX = f ? f.from + f.whole - back : 0;
    const end = Math.min(W + 10, f ? nowX : nodeX + (last - at) * gap);
    for (let f = 0; f < 13; f++) {
      const pts = [], side = f - 6, wild = H * (phoneQuery.matches ? 0.17 : 0.3);
      for (let x = -10; x <= end; x += 9) {
        const wx = x + at * gap;
        // before the first project the threads run loose
        const loose = wx < 0 ? Math.pow(smooth(-wx / (gap * 0.85)), 1.5) * wild : 0;
        pts.push([x, cy + wave(wx, t) + side * 0.5 +
          (loose && loose * (Math.sin(wx * 0.0036 * (1 + f * 0.07) + f * 2.4 + t * (0.25 + f * 0.02)) + 0.45 * Math.sin(wx * 0.009 + f * 5 + t * 0.4))) +
          Math.sin(wx * 0.011 + f * 2.1 + t * (0.7 + f * 0.03)) * (2 + Math.abs(side) * 1.15)]);
      }
      if (f === 6) {
        line(pts, 46, 'rgba(234,74,42,.12)');
        line(pts, 24, 'rgba(255,84,40,.18)');
        line(pts, 9, 'rgba(255,150,110,.4)');
      }
      line(pts, f % 4 ? 1 : 1.8, `rgba(255,${130 + f * 8},${90 + f * 12},.62)`);
    }

    if (f && nowX < W + 20) {        // the open future the flight leaves behind
      for (let b = 0; b < 11; b++) {
        branch(nowX, nowX + at * gap, t, { dir: (b - 5) / 5, len: W - f.from + 60, amp: H * 0.46, grow: 1, hot: 0.35 + (b * 7 % 11) * 0.027, seed: b * 3, threads: 3 });
      }
    }

    if (!f) items.forEach((it, n) => {
      const x0 = nodeX + (n - at) * gap;
      if (x0 > W + 20 || x0 < -reach * 1.6) return;
      const wx = n * gap + nodeX, near = out(n - pos), grow = near;
      if (n === last) {
        for (let b = 0; b < 11; b++) {
          branch(x0, wx, t, { dir: (b - 5) / 5, len: W - nodeX + 60, amp: H * 0.46, grow, hot: 0.35 + (b * 7 % 11) * 0.027, seed: b * 3, threads: 3 });
        }
      } else {
        branch(x0, wx, t, { dir: up(n), len: reach, amp: rise, grow, hot: near, seed: n * 2, threads: 6 });
        branch(x0 + reach * 0.25, wx + reach * 0.25, t, { dir: up(n) * 0.5, len: reach * 0.8, amp: rise * 0.9, grow: clamp(grow * 1.3 - 0.3), hot: near * 0.4, seed: n * 5, threads: 2 });
      }
      const y = cy + wave(wx, t), r = (5 + 9 * near) * (1 + 0.12 * Math.sin(t * 4));
      g.fillStyle = 'rgba(255,106,61,.32)'; g.beginPath(); g.arc(x0, y, r * 2.2, 0, 7); g.fill();
      g.fillStyle = '#fff6f2'; g.beginPath(); g.arc(x0, y, r * 0.6, 0, 7); g.fill();
    });

    // photos ride the branch tips
    items.forEach((it, n) => {
      if (!it.pic) return;
      const grow = out(n - pos), show = boot ? 0 : clamp((grow - 0.1) / 0.35);
      it.pic.style.visibility = show > 0.01 ? 'visible' : 'hidden';
      if (show <= 0.01) return;
      // same curve as branch(), so the photo slides along it
      const x = nodeX + (n - at) * gap + reach * grow - picW / 2;
      const y = cy + up(n) * rise * Math.pow(grow, 1.75) - picW * 0.375 + wave(n * gap + nodeX + reach * grow, t) * 0.5;
      it.pic.style.opacity = show;
      it.pic.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mix(0.12, 1, grow)})`;
    });

    strip.style.setProperty('--at', boot ? 1 - boot.flown : clamp(pos / last));

    items.forEach((it, n) => {
      const show = words(n - pos);
      if (show === it.seen) return;
      it.seen = show;
      it.copy.style.opacity = show;
      it.copy.style.transform = `translateY(${(1 - show) * -up(n) * 26}px)`;   // rises from the strand
    });
    intro.style.opacity = boot ? smooth((boot.flown - 0.9) / 0.1) : smooth(1 - (pos - first) * 2.6);

    const i = clamp(Math.round(pos), first, last);
    ghost.style.opacity = i < 0 ? 0 : 0.3 * words(i - pos);
    if (i !== current) {
      current = i;
      items.forEach((it, n) => it.copy.classList.toggle('is-current', n === i));
      ticks.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      intro.classList.toggle('is-current', i < 0);
      ghost.textContent = i < 0 ? '' : items[i].year;
      ghost.className = 'tl-ghost ' + (up(i) < 0 ? 'is-high' : 'is-low');
    }
  }

  /* The picture eases toward the scroll position and rests wherever scrolling does. */
  function tick(now) {
    const dt = Math.min(50, then ? now - then : 16);
    then = now;
    if (boot) {
      rewind(dt);
      draw(now / 1000);
      frame = requestAnimationFrame(tick);
      return;
    }
    playShots(dt);
    const goal = rawPos();
    pos += (goal - pos) * (1 - Math.exp(-dt / 200));
    if (Math.abs(goal - pos) < 0.0005) pos = goal;
    draw(now / 1000);
    frame = requestAnimationFrame(tick);
  }

  /* ---- opening: the monitor switches on, then flies back from now to the start ---- */
  const WAIT = 600, FLY = 1400;       // ms: a look at "Now", then the flight
  function startBoot() {
    boot = { t: 0, flown: 0, speed: 0, rate: 1, hurry: false };
    pos = first;
    if (document.fonts) document.fonts.load('40px Righteous', 'Now 2021');
    root.classList.add('is-booting');
    items.forEach(it => { const im = it.pic && it.pic.querySelector('img'); if (im) im.loading = 'eager'; });
  }
  function endBoot() {
    if (!boot) return;
    boot = null;
    root.classList.remove('is-booting');
    root.classList.add('is-on');
  }
  function rewind(dt) {
    if (document.documentElement.classList.contains('is-loading')) return;   // splash still up
    root.classList.add('is-on');
    // Someone who starts scrolling early speeds the flight up; it is never cut off half way.
    boot.rate += ((boot.hurry ? 2 : 1) - boot.rate) * (1 - Math.exp(-dt / 160));
    if (boot.hurry && boot.t < WAIT) boot.t = WAIT;
    boot.t += dt * boot.rate;
    const was = boot.flown;
    boot.flown = smooth((boot.t - WAIT) / FLY);
    boot.speed = (boot.flown - was) * 1670 / dt;
    if (boot.flown >= 1) endBoot();
  }
  const hurry = () => { if (boot) boot.hurry = true; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => window.addEventListener(e, hurry, { passive: true }));

  function run() {   // only animate while the monitor is on screen
    const want = live && onScreen;
    if (want && !frame) { then = 0; frame = requestAnimationFrame(tick); }
    if (!want && frame) { cancelAnimationFrame(frame); frame = 0; }
  }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(root);

  window.addEventListener('scroll', () => {
    if (window.scrollY > top + 5) hurry();
  }, { passive: true });

  /* ---- going sideways: drag or swipe the screen, slide along the year strip, or a trackpad ---- */
  const nudge = px => window.scrollBy({ top: px, behavior: 'instant' });
  let drag = null, dragged = false;
  crt.addEventListener('dragstart', e => { if (live) e.preventDefault(); });
  crt.addEventListener('pointerdown', e => {
    dragged = false;
    if (live && e.button === 0 && !e.target.closest('a, button')) drag = { x: e.clientX, t: e.timeStamp, v: 0 };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) < 8) return;
    if (!dragged) { dragged = true; root.classList.add('is-dragging'); }
    const scale = parseFloat(root.style.getPropertyValue('--s')) || 1;
    const px = -dx / scale / gap * step;
    drag.v = mix(drag.v, px / Math.max(1, e.timeStamp - drag.t), 0.5);
    drag.x = e.clientX; drag.t = e.timeStamp;
    nudge(px);
  });
  const drop = e => {
    if (drag && dragged && e.type === 'pointerup' && e.timeStamp - drag.t < 60 && Math.abs(drag.v) > 0.2) {
      window.scrollBy({ top: drag.v * 220, behavior: 'smooth' });   // a flick carries on a little
    }
    drag = null;
    root.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  crt.addEventListener('click', e => {   // letting go of a drag is not a click
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
  }, true);

  strip.addEventListener('pointermove', e => {
    if (!live || !(e.buttons & 1)) return;
    const r = strip.getBoundingClientRect();
    const p = clamp((e.clientX - r.left) / r.width * items.length - 0.5, 0, last);
    window.scrollTo({ top: top + (p - first) * step, behavior: 'instant' });
  });

  root.addEventListener('wheel', e => {
    if (!live || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    nudge(e.deltaX);
  }, { passive: false });

  /* ---- clicks and keys ---- */
  items.forEach((it, i) => {
    if (it.pic) it.pic.addEventListener('click', () => {
      if (live && i !== current) goTo(i);
      else if (live && it.shots && it.shots.length > 1) showShot(it, it.at + 1);
      else it.link.click();
    });
    // Tabbing to a project's link brings that project up.
    it.link.addEventListener('focus', () => { if (live && i !== current) goTo(i); });
  });
  document.addEventListener('keydown', e => {
    if (!live || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!onScreen || document.querySelector('.lightbox.open')) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    goTo(Math.round(rawPos()) + (e.key === 'ArrowRight' ? 1 : -1));
    e.preventDefault();
  });

  /* ---- on / off: tiny windows and reduced motion keep the plain list ---- */
  const fits = window.matchMedia('(min-height: 240px) and (prefers-reduced-motion: no-preference)');
  function setLive() {
    live = fits.matches;
    root.classList.toggle('is-live', live);
    if (live) {
      measure();
      pos = rawPos();
      if (pos < first + 0.02 && !boot) startBoot();
      current = null;
      draw(0);
    } else {
      endBoot();
      root.style.height = '';
      intro.removeAttribute('style');
      items.forEach(it => {
        it.seen = null; it.copy.removeAttribute('style');
        if (it.pic) it.pic.removeAttribute('style');
      });
    }
    run();
  }
  fits.addEventListener('change', setLive);

  // Phones resize the window as the address bar slides away; only a real change counts.
  let seenW = window.innerWidth, seenH = window.innerHeight;
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === seenW && Math.abs(h - seenH) < (w <= 760 ? 120 : 1)) return;
    seenW = w; seenH = h;
    const keep = pos, inside = window.scrollY > top && rawPos() < last;
    measure();
    if (live && inside) window.scrollTo({ top: top + (keep - first) * step, behavior: 'instant' });
  });
  setLive();
}

// Chrome can build this page in the background when someone points at the link.
// Wait until it is really on screen, so sizes and the opening are right.
if (document.prerendering) document.addEventListener('prerenderingchange', startTimeline, { once: true });
else startTimeline();
