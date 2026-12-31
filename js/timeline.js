/* =========================================================
   TIMELINE (timeline.html)
   The page is a plain list of projects in the HTML. When there is room
   and motion is allowed, this turns the list into a pinned amber monitor:
   one glowing strand runs through the years and each project branches off
   it as you scroll. The last item is the future, so it branches every way.
   Position -1 is the opening: loose threads that pull together into one.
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
  const phoneQuery = window.matchMedia('(max-width: 760px)');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const up = n => (n % 2 === 0 ? -1 : 1);      // branches alternate: up, down, up

  let live = false, onScreen = true, frame = 0, idle = 0, resting = true;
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
      if (it.paused || it.shots.length < 2 || Math.abs(n - pos) > 0.15) return;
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
    step = window.innerHeight * 0.7;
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
        line(pts, 16, `rgba(255,120,20,${0.07 + 0.1 * o.hot})`);
        line(pts, 7, `rgba(255,150,50,${0.12 + 0.16 * o.hot})`);
      }
      line(pts, f % 3 ? 1.1 : 1.9, `rgba(255,${190 + f * 6},${110 + f * 14},${0.4 + 0.5 * o.hot})`);
    }
  }

  function draw(t) {
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);

    // chart paper, sliding with the years, and the two limit lines
    const cell = 46, off = ((-pos * gap) % cell + cell) % cell;
    g.lineWidth = 1; g.strokeStyle = 'rgba(255,160,70,.08)'; g.beginPath();
    for (let x = off; x < W; x += cell) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = cy % cell; y < H; y += cell) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
    g.strokeStyle = 'rgba(255,70,40,.6)'; g.setLineDash([12, 9]); g.beginPath();
    for (const y of [cy - H * 0.12, cy + H * 0.12]) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke(); g.setLineDash([]);

    // the main strand; it ends where the future begins
    g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
    const end = Math.min(W + 10, nodeX + (last - pos) * gap);
    for (let f = 0; f < 13; f++) {
      const pts = [], side = f - 6, wild = H * (phoneQuery.matches ? 0.17 : 0.3);
      for (let x = -10; x <= end; x += 9) {
        const wx = x + pos * gap;
        // before the first project the threads run loose
        const loose = wx < 0 ? Math.pow(smooth(-wx / (gap * 0.85)), 1.5) * wild : 0;
        pts.push([x, cy + wave(wx, t) + side * 0.5 +
          (loose && loose * (Math.sin(wx * 0.0036 * (1 + f * 0.07) + f * 2.4 + t * (0.25 + f * 0.02)) + 0.45 * Math.sin(wx * 0.009 + f * 5 + t * 0.4))) +
          Math.sin(wx * 0.011 + f * 2.1 + t * (0.7 + f * 0.03)) * (2 + Math.abs(side) * 1.15)]);
      }
      if (f === 6) {
        line(pts, 46, 'rgba(255,110,10,.07)');
        line(pts, 24, 'rgba(255,130,30,.12)');
        line(pts, 9, 'rgba(255,200,130,.35)');
      }
      line(pts, f % 4 ? 1 : 1.8, `rgba(255,${185 + f * 5},${100 + f * 11},.62)`);
    }

    items.forEach((it, n) => {
      const x0 = nodeX + (n - pos) * gap;
      if (x0 > W + 20 || x0 < -reach * 1.6) return;
      const wx = n * gap + nodeX, near = clamp(1 - Math.abs(n - pos) * 1.3);
      const grow = smooth((pos - n + 0.75) / 0.7);
      if (n === last) {
        for (let b = 0; b < 11; b++) {
          branch(x0, wx, t, { dir: (b - 5) / 5, len: W - nodeX + 60, amp: H * 0.46, grow, hot: 0.35 + (b * 7 % 11) * 0.027, seed: b * 3, threads: 3 });
        }
      } else {
        branch(x0, wx, t, { dir: up(n), len: reach, amp: rise, grow, hot: near, seed: n * 2, threads: 6 });
        branch(x0 + reach * 0.25, wx + reach * 0.25, t, { dir: up(n) * 0.5, len: reach * 0.8, amp: rise * 0.9, grow: clamp(grow * 1.3 - 0.3), hot: near * 0.4, seed: n * 5, threads: 2 });
      }
      const y = cy + wave(wx, t), r = (5 + 9 * near) * (1 + 0.12 * Math.sin(t * 4));
      g.fillStyle = 'rgba(255,170,70,.28)'; g.beginPath(); g.arc(x0, y, r * 2.2, 0, 7); g.fill();
      g.fillStyle = '#fff1d0'; g.beginPath(); g.arc(x0, y, r * 0.6, 0, 7); g.fill();
    });

    // photos ride the branch tips
    items.forEach((it, n) => {
      if (!it.pic) return;
      const show = smooth(1.25 - Math.abs(n - pos) * 1.7) * (boot ? 0.55 : 1);
      it.pic.style.visibility = show > 0.01 ? 'visible' : 'hidden';
      if (show <= 0.01) return;
      const x = nodeX + (n - pos) * gap + reach - picW / 2;
      const y = cy + up(n) * rise - picW * 0.375 + wave(n * gap + nodeX + reach, t) * 0.5;
      it.pic.style.opacity = show;
      it.pic.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${mix(0.6, 1, show)})`;
    });

    strip.style.setProperty('--at', clamp(pos / last));

    const i = clamp(Math.round(pos), first, last);
    if (i !== current) {
      current = i;
      items.forEach((it, n) => it.copy.classList.toggle('is-current', n === i));
      ticks.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      intro.classList.toggle('is-current', i < 0);
      ghost.textContent = i < 0 ? '' : items[i].year;
      ghost.className = 'tl-ghost ' + (up(i) < 0 ? 'is-high' : 'is-low');
    }
  }

  /* The picture eases toward the scroll position; scrolling itself is untouched.
     When scrolling stops between two projects, it settles on the nearer one. */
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
    const goal = resting ? Math.round(rawPos()) : rawPos();
    pos += (goal - pos) * (1 - Math.exp(-dt / 130));
    if (Math.abs(goal - pos) < 0.0005) pos = goal;
    draw(now / 1000);
    frame = requestAnimationFrame(tick);
  }

  /* ---- opening: the monitor switches on, then rewinds from the future to the start ---- */
  function startBoot() {
    boot = { t: 0 };
    pos = last;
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
    boot.t += dt;
    pos = last - (last - first) * smooth((boot.t - 900) / 2700);
    if (boot.t >= 3600) { pos = first; endBoot(); }
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => window.addEventListener(e, endBoot, { passive: true }));

  function run() {   // only animate while the monitor is on screen
    const want = live && onScreen;
    if (want && !frame) { then = 0; frame = requestAnimationFrame(tick); }
    if (!want && frame) { cancelAnimationFrame(frame); frame = 0; }
  }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(root);

  window.addEventListener('scroll', () => {
    if (window.scrollY > top + 5) endBoot();
    resting = false;
    clearTimeout(idle);
    idle = setTimeout(() => { resting = true; }, 170);
  }, { passive: true });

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
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    goTo(Math.round(rawPos()) + (e.key === 'ArrowRight' ? 1 : -1));
    e.preventDefault();
  });

  /* ---- on / off: tiny windows and reduced motion keep the plain list ---- */
  const fits = window.matchMedia('(min-height: 300px) and (prefers-reduced-motion: no-preference)');
  function setLive() {
    live = fits.matches;
    root.classList.toggle('is-live', live);
    if (live) {
      measure();
      pos = Math.round(rawPos());
      if (pos === first && !boot) startBoot();
      current = null;
      draw(0);
    } else {
      endBoot();
      root.style.height = '';
      items.forEach(it => { if (it.pic) it.pic.removeAttribute('style'); });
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
