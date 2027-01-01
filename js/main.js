/* =========================================================
   ELIAS THORNE — shared site behaviour
   Header + footer are defined ONCE here and injected into every
   page, so they stay identical everywhere. Edit them in one place.
   ========================================================= */

/* ---- Single source of truth for site-wide content ---- */
const SITE = {
  name: 'EVAN LAM',
  email: 'evanlam@hawaii.edu',
  location: 'Honolulu, Hawaiʻi',
  tagline: 'Mechanical engineering student at UH Mānoa — robotics, additive manufacturing, and precision design.',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/evan-lam323' },
  ],
  nav: [
    { label: 'Projects', href: 'projects.html', children: 'projects' },
    { label: 'Timeline', href: 'timeline.html', wide: true }, // small phones: inside the Projects menu instead
    { label: 'Certifications', short: 'Certs', href: 'research.html' },
    { label: 'About',    href: 'about.html' },
  ],
  // Individual project pages — shown in the Projects dropdown.
  projects: [
    { label: 'Atlas',                   href: 'project-atlas.html' },
    { label: 'eVTOL Drone',             href: 'project-evtol.html' },
    { label: 'Robotic Arm',             href: 'project-normal-arm.html' },
    { label: 'James Webb Lamp',         href: 'project-webb-lamp.html' },
    { label: 'UH 88″ Weather Sensor',   href: 'project-uh88-weather.html' },
    { label: 'AI Hackathon',            href: 'project-ai-hackathon.html' },
    { label: 'Additive Pump Subsystem', href: 'project-soma-pump.html' },
    { label: '6 DOF Arm',               href: 'project-rose-arm.html' },
    { label: '3D-Printed Mini-Bridge',  href: 'project-mini-bridge.html' },
    { label: 'Steel Bridge',            href: 'project-steel-bridge.html' },
    { label: 'Stair-Climbing Robot',    href: 'project-stair-robot.html' },
    { label: 'FIRST Robotics',          href: 'project-first.html' },
  ],
};

/* ---- Header ---- */
function buildHeader() {
  const current = document.body.dataset.page || '';
  const links = SITE.nav.map(n => {
    let href = n.href;
    // On the home page, keep same-page anchors in-page (smooth scroll, no reload).
    if (current === 'index' && href.startsWith('index.html#')) {
      href = href.slice('index.html'.length); // -> '#work'
    }
    const active = current === n.href.replace('.html', '') ? ' aria-current="page"' : '';

    // Item with a dropdown (e.g. Projects -> individual project pages).
    if (n.children && Array.isArray(SITE[n.children])) {
      const items = SITE[n.children].map(c =>
        `<a class="dropdown-link" href="${c.href}">${c.label}</a>`
      ).join('') + SITE.nav.filter(w => w.wide).map(w =>
        `<a class="dropdown-link nav-narrow" href="${w.href}">${w.label}</a>`
      ).join('');
      return `
        <div class="nav-item has-dropdown">
          <a class="nav-parent" href="${href}"${active}>${n.label}<span class="caret" aria-hidden="true">▾</span></a>
          <div class="dropdown">${items}</div>
        </div>`;
    }
    return `<a href="${href}"${active}${n.wide ? ' class="nav-wide"' : ''}>${n.short
      ? `<span class="nav-long">${n.label}</span><span class="nav-short" aria-label="${n.label}">${n.short}</span>` : n.label}</a>`;
  }).join('');

  return `
  <header class="site-header" id="siteHeader">
    <div class="header-inner">
      <a class="logo" href="index.html">${SITE.name}<span class="dot">.</span></a>
      <nav class="nav">${links}</nav>
    </div>
  </header>`;
}

/* ---- Footer ---- */
function buildFooter() {
  const year = new Date().getFullYear();
  const socials = SITE.socials
    .map(s => `<a href="${s.href}" target="_blank" rel="noopener">${s.label}</a>`)
    .join('');

  return `
  <footer class="site-footer">
    <div class="footer-top">
      <div class="footer-brand">
        <div class="logo">${SITE.name}<span class="dot">.</span></div>
        <p>${SITE.tagline}</p>
        <div class="socials">${socials}</div>
      </div>
      <div class="footer-contact">
        <span class="label">GET IN TOUCH</span>
        <a class="email" href="mailto:${SITE.email}">${SITE.email}</a>
        <span class="loc">${SITE.location}</span>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="footer-bottom-inner">
        <span>© ${year} ${titleCase(SITE.name)} / All Rights Reserved</span>
        <span>Designed + Built with Precision</span>
      </div>
    </div>
  </footer>`;
}

function titleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

/* ---- Inject shared parts ---- */
function injectLayout() {
  const headerMount = document.getElementById('header-mount');
  const footerMount = document.getElementById('footer-mount');
  if (headerMount) headerMount.outerHTML = buildHeader();
  if (footerMount) footerMount.outerHTML = buildFooter();
}

/* ---- Header pops up on scroll ---- */
function initScrollHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  // Header is pinned to the top on every page and follows as you scroll.
  header.classList.add('is-visible');

  // On the landing page the bar sits transparent over the hero, then gains
  // its dark background once you scroll down into the content.
  if (document.body.dataset.page === 'index') {
    const trigger = 80;
    const update = () => header.classList.toggle('is-transparent', window.scrollY <= trigger);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }
}

/* ---- Reveal-on-scroll for elements marked .reveal ---- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  items.forEach(el => io.observe(el));
}

/* ---- Nav dropdowns (hover on desktop, tap on touch) ---- */
function initDropdowns() {
  const items = document.querySelectorAll('.has-dropdown');
  if (!items.length) return;

  items.forEach(item => {
    const parent = item.querySelector('.nav-parent');
    parent.addEventListener('click', (e) => {
      // On touch devices, the first tap opens the menu instead of navigating.
      const isTouch = window.matchMedia('(hover: none)').matches;
      if (isTouch && !item.classList.contains('open')) {
        e.preventDefault();
        items.forEach(o => { if (o !== item) o.classList.remove('open'); });
        item.classList.add('open');
      }
    });
  });

  // Tap/click outside closes any open menu.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-dropdown')) {
      items.forEach(o => o.classList.remove('open'));
    }
  });
}

/* ---- Research page filters ---- */
function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const rows = document.querySelectorAll('.rrow');
  if (!buttons.length) return;
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const type = btn.dataset.type;
      rows.forEach(row => {
        row.hidden = !(type === 'all' || row.dataset.type === type);
      });
    });
  });
}

/* ---- Home "Work" grid discipline filters (multi-select) ----
   Click any combination of Robotics / Structures / Additive to show just
   those cards. "All" clears the selection. With nothing selected we fall
   back to showing everything. */
function initWorkFilters() {
  const buttons = document.querySelectorAll('.work-filter');
  const cards = document.querySelectorAll('.project');
  if (!buttons.length) return;
  const allBtn = document.querySelector('.work-filter[data-disc="all"]');

  const apply = () => {
    const active = [...buttons]
      .filter(b => b.classList.contains('is-active') && b.dataset.disc !== 'all')
      .map(b => b.dataset.disc);
    const showAll = active.length === 0;
    if (allBtn) allBtn.classList.toggle('is-active', showAll);
    cards.forEach(card => {
      card.hidden = !(showAll || active.includes(card.dataset.disc));
    });
  };

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.disc === 'all') {
        // "All" resets to a clean slate.
        buttons.forEach(b => b.classList.toggle('is-active', b.dataset.disc === 'all'));
      } else {
        btn.classList.toggle('is-active');
      }
      apply();
    });
  });

  apply();
}

/* ---- Work-grid covers: mirror each project's cover onto its home-page card ----
   The index work grid ships a hardcoded thumbnail per project. This keeps that
   thumbnail in sync with whatever photo is chosen as the project's cover: for each
   card it derives the project id from the href (project-<id>.html), finds that
   project's step:"cover" row in window.PHOTOS — honoring live #edit moves and
   deletes, same as the project page — and swaps the card image to that file.
   Projects with no cover row keep their baked-in thumbnail. Index-only (no-op
   where there's no work grid). Runs after the label sheet loads so a cover set in
   #edit shows on the home page the moment you return, before it's even baked. */
function initWorkCovers() {
  const cards = document.querySelectorAll('.work-grid a.project[href^="project-"]');
  if (!cards.length || !Array.isArray(window.PHOTOS)) return;
  const moves = loadPhotoMoves();
  const deleted = loadDeletes();
  const rows = window.PHOTOS.map(p => resolveRow(p, moves)).filter(p => !deleted.has(p.file));
  cards.forEach(card => {
    const m = /project-(.+)\.html/.exec(card.getAttribute('href') || '');
    if (!m) return;
    const cover = rows.find(p => p.project === m[1] && p.step === 'cover');
    if (!cover) return;                 // no cover chosen — keep the baked thumbnail
    const thumb = card.querySelector('.project-thumb');
    if (!thumb) return;
    const src = mediaSrc(cover);
    if (isVideoFile(cover.file)) {
      thumb.querySelectorAll('.thumb-img').forEach(el => el.remove());
      const v = document.createElement('video');
      v.className = 'thumb-img';
      v.muted = true; v.loop = true; v.autoplay = true;
      v.setAttribute('playsinline', '');
      setVideo(v, src, () => v.remove());
      thumb.insertBefore(v, thumb.firstChild);
    } else {
      thumb.querySelectorAll('video.thumb-img').forEach(el => el.remove());
      let img = thumb.querySelector('img.thumb-img');
      if (!img) {
        img = document.createElement('img');
        img.className = 'thumb-img';
        img.alt = card.querySelector('.project-title')?.textContent || '';
        img.onerror = function () { this.remove(); };
        thumb.insertBefore(img, thumb.firstChild);
      }
      setImg(img, src, SIZES.thumb);
    }
  });
}

/* ---- Project-page image gallery + lightbox ----
   Builds ONE overlay and reuses it. Tiles whose image hasn't been added yet
   show a placeholder; clicking still opens the lightbox (placeholder view) so
   the interaction can be tested before real photos exist. */
/* The gallery grid is rebuilt on every (re)render, so the lightbox is created
   ONCE and opens via a delegated click — no per-tile handlers to rebind. Tiles
   can hold an image or a video; video tiles play with controls in the box. */
function initGallery() {
  if (!document.querySelector('[data-gallery], .gallery-item')) return;
  if (document.querySelector('.lightbox')) return;   // already built

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = `
    <button class="lb-close" aria-label="Close">×</button>
    <button class="lb-nav lb-prev" aria-label="Previous image">‹</button>
    <figure class="lb-stage">
      <img class="lb-img" alt="" hidden />
      <video class="lb-video" controls playsinline hidden></video>
      <div class="lb-ph" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>
        <span class="lb-ph-text">Image coming soon</span>
      </div>
      <figcaption class="lb-caption"></figcaption>
    </figure>
    <button class="lb-nav lb-next" aria-label="Next image">›</button>`;
  document.body.appendChild(box);

  const lbImg = box.querySelector('.lb-img');
  const lbVideo = box.querySelector('.lb-video');
  const lbPh = box.querySelector('.lb-ph');
  const lbPhText = box.querySelector('.lb-ph-text');
  const lbCap = box.querySelector('.lb-caption');
  let items = [];
  let idx = 0;
  const collect = () => { items = [...document.querySelectorAll('.gallery-item')]; };

  const render = () => {
    const item = items[idx];
    if (!item) return;
    const caption = item.dataset.caption || '';
    lbCap.textContent = caption;
    lbVideo.pause();
    if (item.dataset.video) {
      const clip = mediaSrc(item.dataset);
      if (lbVideo.dataset.src !== clip) {
        lbVideo.dataset.src = clip;
        setVideo(lbVideo, clip, () => {
          lbVideo.hidden = true; lbPh.hidden = false;
          lbPhText.textContent = 'This clip could not be loaded';
        });
      }
      lbVideo.hidden = false; lbImg.hidden = true; lbPh.hidden = true;
      if (lbVideo.readyState) lbVideo.currentTime = 0;
      lbVideo.play().catch(() => {});
      return;
    }
    const img = item.querySelector('img');
    const broken = img && img.complete && img.naturalWidth === 0;
    const hasImage = img && img.getAttribute('src') && !item.classList.contains('is-empty') && !broken;
    if (hasImage) {
      // Show the tile's copy at once, then swap in the full-size one when ready.
      const full = mediaInfo(mediaSrc(item.dataset));
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = caption;
      if (full && full.set) {
        const big = new Image();
        const at = idx;
        big.onload = () => { if (idx === at && box.classList.contains('open')) lbImg.src = big.src; };
        big.src = full.set[full.set.length - 1][0];
      }
      lbImg.hidden = false; lbVideo.hidden = true; lbPh.hidden = true;
    } else {
      lbImg.hidden = true; lbVideo.hidden = true; lbPh.hidden = false;
      lbPhText.textContent = caption || 'Image coming soon';
    }
  };
  const open = i => { idx = i; box.classList.add('open'); render(); document.body.style.overflow = 'hidden'; };
  const close = () => { box.classList.remove('open'); document.body.style.overflow = ''; lbVideo.pause(); };
  const go = d => { if (!items.length) return; idx = (idx + d + items.length) % items.length; render(); };

  // Delegated open: works for tiles built after this ran (re-renders included).
  const tryOpen = target => {
    const item = target.closest('.gallery-item');
    if (!item) return;
    // Don't hijack the editing controls that live on the tile.
    if (target.closest('.photo-move-btn') || target.closest('[contenteditable="true"]')) return;
    collect();
    const i = items.indexOf(item);
    if (i >= 0) open(i);
  };
  document.addEventListener('click', e => tryOpen(e.target));
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement &&
        document.activeElement.classList && document.activeElement.classList.contains('gallery-item')) {
      e.preventDefault(); tryOpen(document.activeElement);
    }
  });

  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); go(-1); });
  box.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); go(1); });
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
}

/* ---- Interactive 3D model: arrows switch between preset camera views ----
   Instead of nudging the orbit left/right, the arrows (and ← / → keys) snap
   the camera to named viewpoints. Drag-to-orbit and scroll-to-zoom still work
   via model-viewer's camera-controls. */
function initModelViewer() {
  const mv = document.querySelector('model-viewer');
  if (!mv) return;
  // The 3D viewer is heavy, so fetch it only as the visitor gets close.
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js').catch(() => {
      mv.closest('.model-section').hidden = true;
    });
  }, { rootMargin: '1200px 0px' });
  io.observe(mv);
  const views = [
    { label: 'Iso',   orbit: '35deg 65deg auto' },
    { label: 'Front', orbit: '0deg 90deg auto'  },
    { label: 'Right', orbit: '90deg 90deg auto' },
    { label: 'Back',  orbit: '180deg 90deg auto'},
    { label: 'Left',  orbit: '-90deg 90deg auto'},
    { label: 'Top',   orbit: '0deg 5deg auto'   },
  ];
  const label = document.querySelector('.model-view-label');
  let i = 0;
  const apply = () => { mv.cameraOrbit = views[i].orbit; if (label) label.textContent = views[i].label; };
  const go = d => { i = (i + d + views.length) % views.length; apply(); };

  document.querySelectorAll('.model-view-btn').forEach(btn =>
    btn.addEventListener('click', () => go(Number(btn.dataset.dir)))
  );

  // Capture arrow keys before model-viewer's own orbit handler runs.
  mv.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); e.stopImmediatePropagation(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); go(1); }
  }, true);

  apply();
}

/* ---- Picture-book process: each card is "dropped" onto the pile ----
   All cards live in ONE sticky stage, stacked in the same grid cell. The pile is
   made taller than the stage, so the browser itself holds the stage still while
   you scroll through the extra height; that scroll distance only decides WHICH
   cards have dropped. Nothing we write has to cancel out the scroll, so the
   cards can't shake against it. Each drop then plays out on a spring, so it is
   smooth however coarse the scroll is, reverses mid-air if you turn back, and
   never stops half-faded with two cards showing through each other. */
function initProcessPile() {
  const pile = document.querySelector('.process-pile .pile');
  if (!pile) return;
  const cards = [...pile.querySelectorAll('.pile-card')];
  if (!cards.length) return;

  const stage = document.createElement('div');
  stage.className = 'pile-stage';
  pile.insertBefore(stage, cards[0]);
  stage.append(...cards);

  const header = document.getElementById('siteHeader');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tilts = cards.map(c => parseFloat(getComputedStyle(c).getPropertyValue('--tilt')) || 0);

  const STEP = 440;     // px of scroll between one card dropping and the next
  const SPRING = 11;    // drop speed: higher lands sooner (11 is about half a second)

  let start = 0;                              // scrollY at which the stage pins
  let flat = false;
  let front = -1;
  const now = cards.map(() => 0);             // drawn progress, 0 = up in the air, 1 = landed
  const speed = cards.map(() => 0);
  const goal = cards.map(() => 0);
  const drawn = cards.map(() => '');

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  const setFront = i => {
    if (i === front) return;
    front = i;
    cards.forEach((card, n) => {
      const isFront = flat || n === front;
      card.classList.toggle('is-front', isFront);
      // Only the top card takes clicks; the others would swallow them.
      card.style.pointerEvents = isFront ? 'auto' : 'none';
      // Leaving a step stops the clip you were watching on it.
      if (!isFront) card.querySelectorAll('video').forEach(v => { if (!v.paused) v.pause(); });
    });
    // Have the clip on this step and the next one ready before they're needed.
    [cards[i], cards[i + 1]].forEach(c => c && warmVideos(c));
  };

  const aim = () => {
    const past = window.scrollY - start;
    let top = 0;
    for (let i = 0; i < cards.length; i++) {
      // The first card is already lying there when the pile scrolls into view.
      goal[i] = i === 0 || past > (i - 0.5) * STEP ? 1 : 0;
      if (goal[i]) top = i;
    }
    setFront(top);
  };

  const draw = () => {
    for (let i = 0; i < cards.length; i++) {
      const p = now[i];
      const e = p;
      const next = i + 1 < cards.length ? now[i + 1] : 0;
      // Falls from slightly above, larger and more askew; sinks a touch once covered.
      const y = -70 * (1 - e);
      const scale = 1 + 0.14 * (1 - e) - 0.03 * next;
      const tilt = tilts[i] * (1 + 1.6 * (1 - e));
      const tf = `translate3d(0,${y.toFixed(2)}px,0) scale(${scale.toFixed(4)}) rotate(${tilt.toFixed(3)}deg)`;
      if (tf === drawn[i]) continue;          // untouched cards cost nothing
      drawn[i] = tf;
      cards[i].style.transform = tf;
      cards[i].style.opacity = clamp(p / 0.4).toFixed(3);
      cards[i].style.visibility = p > 0 ? 'visible' : 'hidden';
    }
  };

  let raf = 0, last = 0;
  const tick = t => {
    const dt = last ? Math.min(t - last, 64) : 16;
    last = t;
    const s = dt / 1000, decay = Math.exp(-SPRING * s);
    let moving = false;
    for (let i = 0; i < cards.length; i++) {
      // critically damped spring: eases in and out, no overshoot
      const d = now[i] - goal[i];
      if (Math.abs(d) < 0.001 && Math.abs(speed[i]) < 0.01) { now[i] = goal[i]; speed[i] = 0; continue; }
      const c = speed[i] + SPRING * d;
      now[i] = goal[i] + (d + c * s) * decay;
      speed[i] = (speed[i] - SPRING * c * s) * decay;
      moving = true;
    }
    draw();
    raf = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) last = 0;
  };
  const onScroll = () => {
    if (flat) return;
    aim();
    if (!raf && goal.some((g, i) => g !== now[i])) raf = requestAnimationFrame(tick);
  };

  const layout = () => {
    // Live editing (#edit), reduced motion, or a screen too short to show a whole
    // card: a plain vertical list, every card visible and clickable.
    const headH = header ? header.offsetHeight : 72;
    pile.classList.remove('is-flat');
    const stageH = stage.offsetHeight;
    const room = window.innerHeight - headH;
    const wantFlat = reduce || document.body.classList.contains('editing-captions') || stageH > room + 40;
    pile.classList.toggle('is-flat', wantFlat);
    if (wantFlat !== flat) { flat = wantFlat; front = -1; }

    if (flat) {
      cancelAnimationFrame(raf); raf = 0; last = 0;
      pile.style.height = '';
      cards.forEach((c, i) => {
        c.style.opacity = 1; c.style.visibility = 'visible';
        c.style.transform = `rotate(${tilts[i]}deg)`;
        drawn[i] = '';
      });
      setFront(0);
      return;
    }
    const pinTop = Math.max(headH + 8, Math.round(headH + (room - stageH) / 2));
    stage.style.top = pinTop + 'px';
    pile.style.height = stageH + (cards.length - 0.5) * STEP + 'px';
    start = pile.getBoundingClientRect().top + window.scrollY - pinTop;
    aim();
    goal.forEach((g, i) => { now[i] = g; speed[i] = 0; });  // land where the scroll already is
    draw();
  };

  layout();
  let winW = window.innerWidth, winH = window.innerHeight;
  window.addEventListener('resize', () => {
    // A phone's address bar sliding away is not a real resize: re-pinning then
    // would make the pile hop mid-scroll. (Entering #edit fires one too: same size.)
    const dw = window.innerWidth - winW, dh = Math.abs(window.innerHeight - winH);
    if (!dw && dh && dh < 130 && window.matchMedia('(hover: none)').matches) return;
    winW = window.innerWidth; winH = window.innerHeight;
    layout();
  }, { passive: true });
  window.addEventListener('load', layout);
  window.addEventListener('scroll', onScroll, { passive: true });
  // Late fonts or a longer caption change the heights: measure again.
  if ('ResizeObserver' in window) {
    let h = stage.offsetHeight;
    new ResizeObserver(() => {
      if (flat || stage.offsetHeight === h) return;
      h = stage.offsetHeight;
      layout();
    }).observe(stage);
  }
}

/* ---- Process as a story: photos pile up on the left, the words follow on the right ----
   Opt in per page with data-layout="story" on the .process-pile section. Built
   from the same cards renderPhotos() fills, so photos, order, titles,
   descriptions and captions still come from js/photos.js. Every photo or clip
   becomes one beat: scrolling drops its polaroid on the pile and brings in its
   words. In #edit the normal cards are kept, so everything stays editable. */
function initProcessStory() {
  const section = document.querySelector('.process-pile[data-layout="story"]');
  const pile = section && section.querySelector('.pile');
  if (!pile || editingRequested()) return;
  window.addEventListener('hashchange', () => { if (editingRequested()) location.reload(); });

  const beats = [];
  [...pile.querySelectorAll('.pile-card')].forEach((card, chapter) => {
    const slides = [...card.querySelectorAll('.pager-slide')].filter(s => s.dataset.file);
    const parts = slides.length ? slides : card.dataset.file ? [card] : [];
    let title = '';
    parts.forEach((el, k) => {
      const media = el.querySelector('.card-media img, .card-media video');
      if (!media) return;
      title = title || el.querySelector('h4')?.textContent.trim() || '';   // one title per chapter
      const desc = [...el.querySelectorAll('p')].find(p => !p.matches('[data-cap]'));
      beats.push({
        chapter, title, media, part: k + 1, parts: parts.length,
        caption: el.querySelector('[data-cap]')?.textContent.trim() || '',
        text: desc ? desc.textContent.trim() : '',
        info: mediaInfo(media.dataset.src || media.dataset.media),
      });
    });
  });
  if (!beats.length) { section.hidden = true; return; }   // nothing to tell yet

  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };

  // Prints come in a few kinds of paper (see .story-shot[data-print] in the css).
  // Each project starts at a different one, so no two pages open the same way.
  const PRINTS = ['classic', 'taped', 'black', 'corners', 'cream'];
  const firstPrint = [...(document.body.dataset.project || '')].reduce((n, c) => n + c.charCodeAt(0), 0);

  const story = make('div', 'story');
  const stage = make('div', 'story-stage');
  const photos = make('div', 'story-photos');
  const words = make('div', 'story-words');
  const rail = make('div', 'story-rail');
  beats.forEach((b, i) => {
    const shot = make('figure', 'story-shot');
    shot.style.setProperty('--r', (b.info && b.info.ratio) || 1.333);
    shot.style.zIndex = i + 1;
    shot.dataset.print = PRINTS[(firstPrint + i) % PRINTS.length];
    b.media.removeAttribute('style');
    if (b.info && b.info.blur) shot.style.setProperty('--blur', `url("${b.info.blur}")`);
    const frame = make('div', 'story-frame');
    frame.append(b.media);
    // a long caption on a narrow print is written smaller
    const long = b.caption.length * 0.75 / ((b.info && b.info.ratio) || 1.333) > 46;
    shot.append(frame, make('figcaption', long ? 'is-long' : '', b.caption));
    photos.append(shot);
    b.shot = shot;
    b.tilt = [-2.2, 1.6, -1.1, 2.6, -3, 1.2, -0.6][i % 7];

    const copy = make('div', 'story-copy');
    copy.append(make('p', 'story-num', String(b.chapter + 1).padStart(2, '0')), make('h3', '', b.title), make('p', 'story-text', b.text));
    // The chapter's words hold still while its photos go by.
    const prev = beats[i - 1];
    b.copy = prev && prev.chapter === b.chapter && prev.text === b.text ? prev.copy : copy;
    if (b.copy === copy) words.append(copy);

    const dot = make('button', 'story-dot' + (b.part === 1 ? ' is-first' : ''));
    dot.type = 'button';
    dot.setAttribute('aria-label', `Photo ${i + 1} of ${beats.length}: ${b.caption || b.title}`);
    dot.addEventListener('click', () => goTo(i));
    rail.append(dot);
    b.dot = dot;
  });
  const count = make('p', 'story-count');
  rail.append(count);
  const side = make('div', 'story-side');
  side.append(words, rail);
  stage.append(photos, side);
  story.append(stage);
  pile.replaceWith(story);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('siteHeader');
  const STEP = 440;       // px of scroll per photo
  const SPRING = 11;      // drop speed, as on the regular pile
  const last = beats.length - 1;
  const now = beats.map(() => 0), speed = beats.map(() => 0), goal = beats.map(() => 0);
  const drawn = beats.map(() => '');
  let start = 0, active = -1, raf = 0, then = 0, onScreen = false;

  const show = i => {
    if (i === active) return;
    active = i;
    count.textContent = `${i + 1} of ${beats.length}`;
    beats.forEach((b, n) => {
      // Only the few prints that can move get their own graphics layer.
      b.shot.style.willChange = Math.abs(n - i) <= 1 ? 'transform, opacity' : 'auto';
      b.shot.classList.toggle('is-front', n === i);
      b.dot.classList.toggle('is-active', n === i);
      b.dot.classList.toggle('is-done', n < i);
      b.copy.classList.toggle('is-current', b.copy === beats[i].copy);
      if (b.media.tagName !== 'VIDEO') return;
      b.media.controls = n === i;       // no player bars poking out of the pile
      if (n !== i && !b.media.paused) b.media.pause();
    });
    clearTimeout(rest);
    rest = setTimeout(settle, 260);
  };
  // Clips load and play once the scrolling rests, so they never compete with it.
  let rest = 0;
  const settle = () => {
    if (saveData()) return;
    beats.slice(Math.max(0, active - 1), active + 2).forEach(b => { if (b.media.tagName === 'VIDEO') b.media.preload = 'auto'; });
    const v = beats[active].media;
    if (v.tagName === 'VIDEO' && onScreen && !reduce) v.play().catch(() => {});
  };

  const draw = () => beats.forEach((b, i) => {
    const p = now[i];
    // How deeply buried: older photos fade back so the top one stands alone.
    const over = (now[i + 1] || 0) + (now[i + 2] || 0);
    const key = p.toFixed(3) + over.toFixed(3);
    if (key === drawn[i]) return;
    drawn[i] = key;
    b.shot.style.transform = `translate3d(0,${(-70 * (1 - p)).toFixed(2)}px,0) scale(${(1 + 0.12 * (1 - p) - 0.02 * Math.min(over, 2)).toFixed(4)}) rotate(${(b.tilt * (1 + 1.6 * (1 - p))).toFixed(3)}deg)`;
    const alpha = Math.min(1, p / 0.4) * Math.max(0, 1 - over / 2);
    b.shot.style.opacity = alpha.toFixed(3);
    b.shot.style.visibility = alpha > 0 ? 'visible' : 'hidden';
  });

  const tick = t => {
    const s = then ? Math.min(t - then, 64) / 1000 : 0.016;
    then = t;
    const decay = Math.exp(-SPRING * s);
    let moving = false;
    for (let i = 0; i <= last; i++) {
      const d = now[i] - goal[i];
      if (reduce || (Math.abs(d) < 0.001 && Math.abs(speed[i]) < 0.01)) { now[i] = goal[i]; speed[i] = 0; continue; }
      const c = speed[i] + SPRING * d;
      now[i] = goal[i] + (d + c * s) * decay;
      speed[i] = (speed[i] - SPRING * c * s) * decay;
      moving = true;
    }
    draw();
    raf = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) then = 0;
  };

  const aim = () => {
    const at = Math.max(0, Math.min(last, Math.floor((window.scrollY - start) / STEP + 0.5)));
    goal.forEach((_, i) => { goal[i] = i <= at ? 1 : 0; });
    show(at);
  };
  const onScroll = () => {
    aim();
    if (!raf && goal.some((g, i) => g !== now[i])) raf = requestAnimationFrame(tick);
  };
  function goTo(i) {
    const y = Math.round(start + i * STEP);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  const layout = () => {
    const headH = header ? header.offsetHeight : 72;
    stage.style.top = headH + 'px';
    stage.style.setProperty('--head', headH + 'px');
    // The words share one spot; reserve room for the longest so nothing shifts.
    const tallest = Math.max(...[...words.children].map(c => c.scrollHeight));
    words.style.minHeight = tallest + 'px';
    story.style.height = stage.offsetHeight + last * STEP + STEP * 0.6 + 'px';
    start = story.getBoundingClientRect().top + window.scrollY - headH;
    aim();
    goal.forEach((g, i) => { now[i] = g; speed[i] = 0; });
    draw();
  };

  // Clips only run while the story is on screen.
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    const v = beats[active] && beats[active].media;
    if (!v || v.tagName !== 'VIDEO') return;
    if (!onScreen) v.pause();
    else if (!reduce && !saveData()) v.play().catch(() => {});
  }, { threshold: 0.35 }).observe(stage);

  layout();
  let winW = window.innerWidth, winH = window.innerHeight;
  window.addEventListener('resize', () => {
    const dw = window.innerWidth - winW, dh = Math.abs(window.innerHeight - winH);
    if (!dw && dh && dh < 130 && window.matchMedia('(hover: none)').matches) return;   // phone address bar
    winW = window.innerWidth; winH = window.innerHeight;
    layout();
  }, { passive: true });
  window.addEventListener('load', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---- Per-step photo pager (mini-bridge) ----
   A process card can hold several sub-photos (1.0, 1.1, …). Left/right arrows
   and the dots page between them. Rather than sliding a filmstrip, each swap
   sweeps the whole grey card: the outgoing card drifts off to one side and fades
   out while the incoming one sweeps in from the arrow's side, lands on top, and
   settles upright. Each card takes its OWN small random tilt during the sweep,
   so every swap feels hand-placed.
   Sizing is CSS-driven, not JS-measured: the current slide keeps `position:
   relative` (see .js-pager .pager-slide.is-current) so it flows and gives the
   viewport its height on its own — no offsetHeight reads that can fail to stick.
   Each slide carries its own [data-file] + [data-cap], so the live caption
   editor still picks them up. */
function initCardPagers() {
  const pagers = document.querySelectorAll('[data-pager]');
  if (!pagers.length) return;

  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (min, max) => Math.random() * (max - min) + min;

  pagers.forEach(pager => {
    // Guard against re-wiring on a live re-render: only touch fresh pagers.
    if (pager.dataset.wired) return;
    pager.dataset.wired = '1';
    const slides = [...pager.querySelectorAll('.pager-slide')];
    const dotsWrap = pager.querySelector('.pager-dots');

    // A single photo needs no controls — strip them out and leave the image.
    if (slides.length <= 1) {
      pager.querySelectorAll('.pager-arrow').forEach(el => el.remove());
      if (dotsWrap) dotsWrap.remove();
      return;
    }

    const prev = pager.querySelector('.pager-prev');
    const next = pager.querySelector('.pager-next');
    let i = 0;
    let animating = false;

    // Grey out (and disable) the arrow you can't use: prev at the first photo,
    // next at the last. The pager no longer wraps around.
    const updateArrows = () => {
      prev.classList.toggle('is-disabled', i <= 0);
      next.classList.toggle('is-disabled', i >= slides.length - 1);
    };

    // Take over: stack the slides so they can overlap during the sweep. Only the
    // .is-current slide flows (and sizes the box); the rest sit absolutely on top.
    pager.classList.add('js-pager');

    const dots = slides.map((_, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pager-dot';
      b.setAttribute('aria-label', `Photo ${n + 1}`);
      b.addEventListener('click', () => go(n, Math.sign(n - i)));
      dotsWrap.appendChild(b);
      return b;
    });

    // Each slide rests at its OWN small tilt, independent of the parent card's
    // tilt, so the bordered grey square sits askew of the pile rather than
    // aligned with it. (The viewport is overflow:visible so this tilt isn't
    // clipped — see CSS.)
    slides.forEach(s => { s._rest = rnd(-3.5, 3.5); });
    // Open on the first slide, already at its resting tilt.
    slides.forEach((s, n) => {
      s.classList.toggle('is-current', n === 0);
      s.setAttribute('aria-hidden', n === 0 ? 'false' : 'true');
      if (n === 0) s.style.transform = `rotate(${s._rest.toFixed(2)}deg)`;
    });
    dots.forEach((d, n) => d.classList.toggle('is-active', n === 0));
    updateArrows();   // prev starts disabled on the first photo

    const go = (n, dir) => {
      if (n < 0 || n >= slides.length) return;   // no wrap-around at the ends
      if (n === i || animating) return;
      // Which way the new card sweeps in from. Arrows say so explicitly (next
      // enters from the right); dots infer it from the jump direction.
      dir = dir || Math.sign(n - i) || 1;
      const cur = slides[i];
      const nxt = slides[n];

      dots.forEach((d, k) => d.classList.toggle('is-active', k === n));
      cur.setAttribute('aria-hidden', 'true');
      nxt.setAttribute('aria-hidden', 'false');

      if (REDUCE) {
        cur.classList.remove('is-current');
        nxt.classList.add('is-current');
        cur.style.cssText = '';
        nxt.style.cssText = '';
        nxt.style.transform = `rotate(${nxt._rest.toFixed(2)}deg)`;
        i = n;
        updateArrows();
        warmVideos(pager);
        return;
      }

      animating = true;
      // The incoming card sweeps in from a full frame off (on the arrow's side)
      // and settles upright; the outgoing card drifts off the other way and
      // fades. Each card gets its own small random tilt during the sweep.
      const enterX = dir > 0 ? 108 : -108;   // % of its own width, fully off-frame
      const leaveX = dir > 0 ? -64 : 64;
      const enterTilt = rnd(-5, 5);
      const leaveTilt = rnd(-5, 5);
      const pose = (x, tilt) => `translateX(${x}%) rotate(${tilt.toFixed(2)}deg)`;

      // Outgoing: drop out of flow (absolute) so the incoming slide, now current,
      // sizes the viewport; then slide it off and fade it.
      cur.classList.remove('is-current');
      cur.classList.add('is-swapping');

      // Incoming: becomes current, but pre-posed off-frame with transitions off,
      // then a reflow flush so it animates FROM that pose instead of jumping.
      nxt.classList.add('is-current', 'is-swapping');
      nxt.style.transition = 'none';
      nxt.style.opacity = '0';
      nxt.style.transform = pose(enterX, enterTilt);
      void nxt.offsetWidth;                  // commit the start pose
      nxt.style.transition = '';

      // End pose — both cards animate: incoming sweeps in and settles at its own
      // resting tilt, outgoing slides off and fades.
      nxt.style.opacity = '1';
      nxt.style.transform = pose(0, nxt._rest);
      cur.style.opacity = '0';
      cur.style.transform = pose(leaveX, leaveTilt);

      const finish = e => {
        // Ignore the opacity transitionend (fires first); wait for the transform
        // sweep to land — or the fallback timer, if the event never arrives.
        if (e && e.propertyName !== 'transform') return;
        nxt.removeEventListener('transitionend', finish);
        clearTimeout(timer);
        cur.classList.remove('is-swapping');
        nxt.classList.remove('is-swapping');
        cur.style.cssText = '';            // back to hidden absolute default
        nxt.style.cssText = '';            // clear the transition/opacity overrides
        nxt.style.transform = `rotate(${nxt._rest.toFixed(2)}deg)`;  // hold rest tilt
        animating = false;
      };
      nxt.addEventListener('transitionend', finish);
      const timer = setTimeout(finish, 850); // fallback if transitionend misses

      i = n;
      updateArrows();
      warmVideos(pager);
    };

    prev.addEventListener('click', () => go(i - 1, -1));
    next.addEventListener('click', () => go(i + 1, 1));
  });
}

/* ---- Photo label sheet: place each photo from js/photos.js into its slot ----
   Every project page carries data-project on <body>. This reads window.PHOTOS,
   keeps only the rows for this project, and drops each one into place:
     step "cover"        -> the .project-cover image
     step "process-N"    -> the pile card marked data-slot="process-N"
     step "gallery"      -> a tile built into the [data-gallery] grid
   Captions come from the sheet but can be overridden live by the editor
   (stored per-file in localStorage) — see initCaptionEditor. */
const CAPTION_KEY = 'photoCaptions';
const MOVES_KEY   = 'photoMoves';

function loadCaptionOverrides() {
  try { return JSON.parse(localStorage.getItem(CAPTION_KEY) || '{}'); }
  catch { return {}; }
}
function captionFor(entry, overrides) {
  const o = overrides[entry.file];
  return (o != null ? o : entry.caption) || '';
}

/* Live header overrides set by the on-page title editor (#edit): { file: title }.
   Mirrors captions — a process card's heading ("Game Analysis", …) can be edited
   in place and is stored per-file until baked in with "Copy label sheet". */
const TITLE_KEY = 'photoTitles';
function loadTitleOverrides() {
  try { return JSON.parse(localStorage.getItem(TITLE_KEY) || '{}'); }
  catch { return {}; }
}
function titleFor(entry, overrides) {
  const o = overrides && overrides[entry.file];
  return (o != null ? o : entry.title) || '';
}

/* Live description overrides set by the on-page editor (#edit): { file: text }.
   The paragraph under a process card's photo (its step write-up) can be edited in
   place and is stored per-file in localStorage[photoDescs] until baked into the
   label sheet as the row's `desc`. */
const DESC_KEY = 'photoDescs';
function loadDescOverrides() {
  try { return JSON.parse(localStorage.getItem(DESC_KEY) || '{}'); }
  catch { return {}; }
}
function descFor(entry, overrides) {
  const o = overrides && overrides[entry.file];
  return (o != null ? o : entry.desc) || '';
}

/* Live photo moves set by the on-page mover (#edit): { file: {project, step} }.
   These override a row's slot without touching js/photos.js until you "Copy
   label sheet". */
function loadPhotoMoves() {
  try { return JSON.parse(localStorage.getItem(MOVES_KEY) || '{}'); }
  catch { return {}; }
}
function savePhotoMoves(moves) { localStorage.setItem(MOVES_KEY, JSON.stringify(moves)); }
// Effective {project, step} for a raw PHOTOS row, applying any live move.
function resolveRow(p, moves) {
  const m = moves && moves[p.file];
  return m ? { ...p, project: m.project, step: m.step } : p;
}

/* Live photo deletes set by the on-page editor (#edit): an array of filenames
   removed from the layout. Like moves, these are non-destructive — the row is
   dropped from render + the label sheet, but the underlying file stays on disk.
   "Reset my edits" (or Undo) brings it back. */
const DELETES_KEY = 'photoDeletes';
function loadDeletes() {
  try { const a = JSON.parse(localStorage.getItem(DELETES_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }
  catch { return new Set(); }
}
function saveDeletes(set) { localStorage.setItem(DELETES_KEY, JSON.stringify([...set])); }
function isDeleted(file) { return loadDeletes().has(file); }

// A file whose name ends in a video extension renders as <video>, not <img>.
const VIDEO_RE = /\.(mp4|webm|mov|m4v|ogv|ogg)$/i;
const isVideoFile = f => VIDEO_RE.test(f || '');

// Media lives in images/ by default; rows injected from a videos/<project>/ folder
// (see initVideoFolder) carry a `dir`, so their src resolves there instead.
const mediaSrc = entry => (entry && entry.dir ? String(entry.dir).replace(/\/+$/, '') + '/' : 'images/') + entry.file;

/* ---- Fast web copies (js/media.js, built by optimize-media.py) ----
   Each photo has small WebP sizes and each clip a compact MP4 plus a poster.
   A file with no web copy yet simply loads its original. */
const mediaInfo = src => (window.MEDIA && window.MEDIA[src]) || null;
const SIZES = {
  cover:   '(max-width: 1400px) 92vw, 1240px',
  card:    '(max-width: 560px) 80vw, 440px',
  gallery: '(max-width: 560px) 92vw, 420px',
  thumb:   '(max-width: 560px) 92vw, (max-width: 900px) 46vw, 32vw',
  slot:    '(max-width: 900px) 92vw, 600px',
};
const saveData = () => !!(navigator.connection && navigator.connection.saveData);

/* Point an <img> at the right-sized copy of `src`, showing its blurred preview
   in the meantime. A no-op when the image already holds that photo. */
function setImg(img, src, sizes) {
  if (img.dataset.src === src) return;
  img.dataset.src = src;
  const m = mediaInfo(src);
  if (m && m.set) {
    img.sizes = sizes;
    img.srcset = m.set.map(([u, w]) => `${u} ${w}w`).join(', ');
    img.src = m.set[0][0];
  } else {
    img.removeAttribute('srcset');
    img.src = src;
  }
  if (m && m.blur && !(img.complete && img.naturalWidth)) {
    img.style.background = `url("${m.blur}") center / cover no-repeat`;
    img.addEventListener('load', () => { img.style.background = ''; }, { once: true });
  }
}

/* Same for a <video>: the poster shows at once and the clip itself waits until
   warmVideos() or a press of play. Falls back to the original file. */
function setVideo(v, src, onFail) {
  const m = mediaInfo(src);
  v.preload = m ? 'none' : 'metadata';
  if (m && m.poster) v.poster = m.poster;
  v.onerror = () => {
    if (m && v.getAttribute('src') !== src) { v.src = src; return; }
    onFail();
  };
  v.src = m ? m.mp4 : src;
}

/* Buffer the clip showing in a process card, and the one a click away. */
function warmVideos(scope) {
  if (saveData()) return;
  const slides = [...scope.querySelectorAll('.pager-slide')];
  const at = Math.max(0, slides.findIndex(s => s.classList.contains('is-current')));
  const near = slides.length ? slides.slice(at, at + 2) : [scope];
  near.forEach(el => el.querySelectorAll('video').forEach(v => {
    if (v.preload !== 'auto') v.preload = 'auto';
  }));
}

const MOVE_PROJECTS = ['uh88-weather', 'rose-arm', 'mini-bridge', 'steel-bridge', 'soma-pump', 'stair-robot', 'kealakehe', 'normal-arm', 'atlas', 'evtol', 'webb-lamp', 'ai-hackathon', 'personal'];
// How many process-step cards each project page actually has. The mover only
// offers slots that exist on the target page — moving a photo to a step the page
// doesn't have would just make it disappear.
const PROCESS_STEP_COUNTS = {
  'uh88-weather': 5, 'rose-arm': 6, 'mini-bridge': 5, 'steel-bridge': 5,
  'soma-pump': 7, 'stair-robot': 5, 'kealakehe': 5, 'normal-arm': 4, 'atlas': 0, 'evtol': 3, 'webb-lamp': 4, 'ai-hackathon': 3, 'personal': 0,
};

/* A process step can hold several photos, shown as a mini-bridge-style pager
   whose slides are numbered N.0, N.1, N.2… A photo's slot is therefore either a
   plain step ("process-5", = position 0) or a sub-slot ("process-5.2"). These
   two helpers split a step string into its base card and its sub-index. */
const PROC_RE = /^process-(\d+)(?:\.(\d+))?$/;
function baseStep(step) { const m = PROC_RE.exec(step || ''); return m ? ('process-' + m[1]) : step; }
function stepIndex(step) { const m = PROC_RE.exec(step || ''); return (m && m[2] != null) ? parseInt(m[2], 10) : null; }
function baseNumOf(step) { const m = PROC_RE.exec(step || ''); return m ? parseInt(m[1], 10) : null; }

/* Empty photo slots the author reserved with the on-page "+" button (edit mode).
   Stored as a per-project minimum slide count per step: { project: { "process-5": 3 } }.
   Photos carry their own sub-index; this only keeps *empty* trailing slots alive
   across re-renders so a photo can be moved into them. */
const PROCSLOTS_KEY = 'processSlots';
function loadProcSlots() {
  try { return JSON.parse(localStorage.getItem(PROCSLOTS_KEY) || '{}'); }
  catch { return {}; }
}
function saveProcSlots(o) { localStorage.setItem(PROCSLOTS_KEY, JSON.stringify(o)); }
function reservedFor(project, base) { const o = loadProcSlots(); return (o[project] && o[project][base]) || 0; }
function setReserved(project, base, n) {
  const o = loadProcSlots();
  o[project] = o[project] || {};
  if (n > 0) o[project][base] = n; else delete o[project][base];
  if (!Object.keys(o[project]).length) delete o[project];
  saveProcSlots(o);
}

/* Turn a step's photos + reserved-empty count into an ordered array of slide
   positions. Each entry is a photo row (filled slide) or null (empty slide).
   Photos with an explicit sub-index land at that position; un-indexed ("bare")
   photos fill the lowest free positions in order; the array is padded to the
   reserved minimum so author-added empty slots stay put. */
function layoutStepSlots(group, reserved) {
  const explicit = [], bare = [];
  group.forEach(r => { const idx = stepIndex(r.step); if (idx == null) bare.push(r); else explicit.push({ idx, r }); });
  let count = reserved || 0;
  explicit.forEach(e => { count = Math.max(count, e.idx + 1); });
  const arr = new Array(count).fill(null);
  explicit.forEach(e => { if (e.idx < arr.length) arr[e.idx] = e.r; });
  bare.forEach(r => { const k = arr.indexOf(null); if (k === -1) arr.push(r); else arr[k] = r; });
  return arr;
}

/* Placement templates: process/cover slots get rebuilt destructively (single ->
   pager, empty -> filled, filled -> empty), so we snapshot their pristine markup
   once and restore from it on every (re)render. That makes renderPhotos()
   idempotent — which the live mover relies on to re-place photos without a page
   reload. */
let PHOTO_TEMPLATES = null;
function snapshotPhotoTemplates() {
  PHOTO_TEMPLATES = { cover: null, process: new Map() };
  const cover = document.querySelector('[data-photo-cover]');
  if (cover) PHOTO_TEMPLATES.cover = cover.innerHTML;
  document.querySelectorAll('[data-slot^="process-"]').forEach(slot => {
    PHOTO_TEMPLATES.process.set(slot, slot.innerHTML);
  });
}

function initPhotos() {
  if (!document.body.dataset.project || !Array.isArray(window.PHOTOS)) return;
  snapshotPhotoTemplates();
  renderPhotos();
}

/* Re-runnable placement. Restores each slot from its template, then drops the
   project's photos (or videos) into place. Safe to call again after a live edit
   (see rerenderPhotos). */
function renderPhotos() {
  const project = document.body.dataset.project;
  if (!project || !Array.isArray(window.PHOTOS)) return;
  const overrides = loadCaptionOverrides();
  const titleOverrides = loadTitleOverrides();
  const descOverrides = loadDescOverrides();
  const moves = loadPhotoMoves();
  const deleted = loadDeletes();
  const rows = window.PHOTOS.map(p => resolveRow(p, moves))
    .filter(p => p.project === project && !deleted.has(p.file));
  const find = step => rows.find(p => p.step === step);

  // -- Cover --
  const cover = document.querySelector('[data-photo-cover]');
  if (cover) {
    if (PHOTO_TEMPLATES && PHOTO_TEMPLATES.cover != null) cover.innerHTML = PHOTO_TEMPLATES.cover;
    cover.classList.remove('is-empty');
    delete cover.dataset.file;
    const entry = find('cover');
    if (entry) {
      cover.dataset.file = entry.file;
      setSlotMedia(cover, entry, overrides);
    } else {
      cover.classList.add('is-empty');
      cover.querySelectorAll('img, video').forEach(el => el.remove());
    }
  }

  // -- Process steps --
  //  A step gathers every photo whose slot's base card matches it (process-5,
  //  process-5.0, process-5.2 …) plus any empty slots the author reserved.
  //  0/1 slide -> single card (or empty placeholder); 2+ -> mini-bridge pager
  //  with slides numbered N.0, N.1, N.2…
  document.querySelectorAll('[data-slot^="process-"]').forEach(slot => {
    if (PHOTO_TEMPLATES && PHOTO_TEMPLATES.process.has(slot)) {
      slot.innerHTML = PHOTO_TEMPLATES.process.get(slot);
      delete slot.dataset.file;
    }
    const base = slot.dataset.slot;
    const group = rows.filter(p => baseStep(p.step) === base);
    const arr = layoutStepSlots(group, reservedFor(project, base));

    if (arr.length <= 1) {
      const media = slot.querySelector('.card-media, .step-media') || slot;
      const cap = slot.querySelector('.card-photo-cap');
      const head = slot.querySelector('.card-head h4');
      const entry = arr[0] || null;
      if (!entry) {
        if (media && media.classList) media.classList.add('is-empty');
        slot.querySelectorAll('img, video').forEach(el => el.remove());
      } else {
        slot.dataset.file = entry.file;
        setSlotMedia(media, entry, overrides);
        if (cap) cap.textContent = captionFor(entry, overrides);
        // Apply an edited/authored heading, if any; otherwise keep the card's
        // hand-written default (restored from the template above).
        if (head) { const t = titleFor(entry, titleOverrides); if (t) head.textContent = t; }
        // Same for the step's description paragraph (the plain <p>, not the caption).
        // If the card was authored without a description <p> but this photo now
        // carries a baked/edited `desc`, add one so it still shows.
        const d = descFor(entry, descOverrides);
        if (d) {
          let descP = [...slot.querySelectorAll(':scope > p')].find(p => !p.classList.contains('card-photo-cap'));
          if (!descP) {
            descP = document.createElement('p');
            descP.className = 'card-desc';
            if (cap) cap.insertAdjacentElement('afterend', descP); else slot.appendChild(descP);
          }
          descP.textContent = d;
        }
      }
      return;
    }
    buildProcessPager(slot, arr, overrides, titleOverrides, descOverrides);
  });

  // -- Gallery (built from every "gallery" row) --
  const grid = document.querySelector('[data-gallery]');
  if (grid) {
    const gal = rows.filter(p => p.step === 'gallery');
    grid.innerHTML = '';
    if (!gal.length) {
      grid.closest('.gallery-section').hidden = !editingRequested();
      grid.innerHTML = `<p class="gallery-empty">No gallery photos yet — add rows with <code>step: "gallery"</code> in <code>js/photos.js</code>.</p>`;
    }
    gal.forEach(entry => grid.appendChild(buildGalleryItem(entry, overrides)));
  }
}

/* Drop the right media node (img OR video) into a .card-media / cover container,
   replacing whatever media node the template left there. */
function setSlotMedia(media, entry, overrides) {
  const cap = captionFor(entry, overrides);
  const markEmpty = () => { if (media && media.classList) media.classList.add('is-empty'); };
  if (isVideoFile(entry.file)) {
    media.querySelectorAll('img').forEach(el => el.remove());
    let v = media.querySelector('video');
    if (!v) { v = document.createElement('video'); media.insertBefore(v, media.firstChild); }
    v.className = 'card-video';
    v.muted = true; v.loop = true; v.controls = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-label', cap);
    setVideo(v, mediaSrc(entry), () => { markEmpty(); v.remove(); });
  } else {
    media.querySelectorAll('video').forEach(el => el.remove());
    // The project cover sits above the fold, so load it eagerly at high
    // priority instead of lazily — it's the first thing a visitor sees.
    const isCover = !!(media.closest && media.closest('[data-photo-cover]'));
    let img = media.querySelector('img');
    if (!img) { img = document.createElement('img'); img.decoding = 'async'; media.insertBefore(img, media.firstChild); }
    img.loading = isCover ? 'eager' : 'lazy';
    if (isCover) img.setAttribute('fetchpriority', 'high');
    img.alt = cap;
    img.onerror = () => { markEmpty(); img.remove(); };
    setImg(img, mediaSrc(entry), isCover ? SIZES.cover : SIZES.card);
  }
}

const GALLERY_PH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>';

/* One gallery tile — an <img>, or for a video file a muted first-frame <video>
   with a ▶ badge (it plays with controls in the lightbox). */
function buildGalleryItem(entry, overrides) {
  const cap = captionFor(entry, overrides);
  const fig = document.createElement('figure');
  fig.className = 'gallery-item';
  fig.tabIndex = 0;
  fig.dataset.caption = cap;
  fig.dataset.file = entry.file;
  fig.style.setProperty('--r', (mediaInfo(mediaSrc(entry)) || {}).ratio || 1.333);
  if (entry.dir) fig.dataset.dir = entry.dir;

  const ph = document.createElement('div');
  ph.className = 'gallery-ph';
  ph.innerHTML = `${GALLERY_PH_SVG}<span>${entry.file}</span>`;
  const capEl = document.createElement('figcaption');
  capEl.dataset.cap = '';
  capEl.textContent = cap;

  if (isVideoFile(entry.file)) {
    fig.dataset.video = '1';
    // With a poster the tile is just a picture; the clip loads in the lightbox.
    const poster = (mediaInfo(mediaSrc(entry)) || {}).poster;
    const v = document.createElement(poster ? 'img' : 'video');
    v.className = 'gallery-video';
    v.addEventListener('error', () => { fig.classList.add('is-empty'); v.remove(); });
    if (poster) {
      v.alt = cap; v.loading = 'lazy'; v.decoding = 'async';
      const { blur } = mediaInfo(mediaSrc(entry));
      v.style.background = `url("${blur}") center / cover no-repeat`;
      v.src = poster;
    } else {
      v.muted = true; v.preload = 'metadata';
      v.setAttribute('playsinline', '');
      v.src = mediaSrc(entry) + '#t=0.1';   // show the first frame as a poster
    }
    const badge = document.createElement('span');
    badge.className = 'gallery-play';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '▶';
    fig.append(v, badge, ph, capEl);
  } else {
    const img = document.createElement('img');
    img.alt = cap;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => { fig.classList.add('is-empty'); img.remove(); });
    setImg(img, mediaSrc(entry), SIZES.gallery);
    fig.append(img, ph, capEl);
  }
  return fig;
}

/* Turn a single-photo process card into the mini-bridge photo pager so a step
   can hold several photos/videos. Each becomes its own grey card (keeping the
   step's number, title and description) that sweeps in on arrow/dot paging.
   initCardPagers() — which runs after this — wires up the sweep animation. */
function buildProcessPager(slot, entries, overrides, titleOverrides, descOverrides) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Reuse the step's heading title, but replace its number per slide with the
  // sub-number N.i so each photo reads 5.0, 5.1, 5.2… (like mini-bridge).
  const titleHTML = slot.querySelector('.card-head h4')?.outerHTML || '';
  const cardNum = (slot.querySelector('.card-num')?.textContent || '').trim();
  const baseNum = parseInt(cardNum.replace(/\D/g, ''), 10) || parseInt((slot.dataset.slot || '').replace('process-', ''), 10) || '';
  // Each slide can carry its own title (e.g. mini-bridge's per-photo headings);
  // fall back to the step's shared title when a photo row has none.
  const headFor = (sub, entry) => {
    const et = entry && titleFor(entry, titleOverrides);
    const t = et ? `<h4>${esc(et)}</h4>` : titleHTML;
    return `<div class="card-head"><span class="card-num">${esc(sub)}</span>${t}</div>`;
  };
  // The step's written description is the plain <p> that isn't the photo caption.
  const descEl = [...slot.querySelectorAll(':scope > p')].find(p => !p.classList.contains('card-photo-cap'));
  const descHTML = descEl ? descEl.innerHTML : '';
  const phSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>';

  const slides = entries.map((entry, i) => {
    const sub = `${baseNum}.${i}`;
    // Empty slot the author reserved with "+": a labelled placeholder, no photo.
    // Fill it by opening another photo's Move and picking this sub-slot.
    if (!entry) {
      return `
      <div class="pager-slide pager-slide--blank" data-blank data-sub="${esc(sub)}">
        ${headFor(sub)}
        <div class="card-media is-empty">
          <div class="media-ph">${phSvg}<span>${esc(sub)} · empty</span></div>
        </div>
        <p class="pager-blank-hint">Empty slot <b>${esc(sub)}</b> — open any photo's <b>Move</b> and choose <code>${esc(sub)}</code> to drop it here.</p>
        ${descHTML ? `<p class="card-desc">${descHTML}</p>` : ''}
      </div>`;
    }
    const cap = captionFor(entry, overrides);
    const mediaHTML = isVideoFile(entry.file)
      ? `<video class="card-video" muted loop controls playsinline preload="none" aria-label="${esc(cap)}"
                data-media="${esc(mediaSrc(entry))}"></video>`
      : `<img alt="${esc(cap)}" loading="lazy" decoding="async" data-media="${esc(mediaSrc(entry))}" />`;
    return `
      <div class="pager-slide" data-file="${esc(entry.file)}">
        ${headFor(sub, entry)}
        <div class="card-media">
          ${mediaHTML}
          <div class="media-ph">${phSvg}<span>${esc(sub)}</span></div>
        </div>
        <p class="card-photo-cap" data-cap>${esc(cap)}</p>
        ${(() => { const d = descFor(entry, descOverrides); const body = d ? esc(d) : descHTML; return body ? `<p class="card-desc">${body}</p>` : ''; })()}
      </div>`;
  }).join('');

  slot.innerHTML = `
    <div class="card-pager" data-pager>
      <div class="pager-viewport"><div class="pager-track">${slides}</div></div>
      <button class="pager-arrow pager-prev" type="button" aria-label="Previous photo">‹</button>
      <button class="pager-arrow pager-next" type="button" aria-label="Next photo">›</button>
      <div class="pager-dots"></div>
    </div>`;
  slot.querySelectorAll('[data-media]').forEach(el => {
    const fail = () => { el.closest('.card-media')?.classList.add('is-empty'); el.remove(); };
    if (el.tagName === 'VIDEO') { el.muted = true; setVideo(el, el.dataset.media, fail); }
    else { el.onerror = fail; setImg(el, el.dataset.media, SIZES.card); }
  });
}

/* Re-run placement after a live move: re-place photos, wire any new pagers,
   re-decorate for editing, and let the sticky pile re-measure card heights. */
function rerenderPhotos() {
  renderPhotos();
  initCardPagers();
  if (document.body.classList.contains('editing-captions')) decorateEditing();
  window.dispatchEvent(new Event('resize'));
}

/* ---- Live caption editor ----
   Add  #edit  to any project-page URL (…/project-uh88-weather.html#edit) to
   turn on editing. Captions become type-in fields; changes save to this
   browser instantly. "Copy label sheet" hands you the full js/photos.js text
   with your captions merged in — paste it over the file to make them
   permanent (and visible to everyone / on every device). */
function editingRequested() {
  return location.hash.replace('#', '') === 'edit'
      || new URLSearchParams(location.search).has('edit');
}

function initCaptionEditor() {
  if (!document.body.dataset.project) return;

  const enable = () => {
    if (document.body.classList.contains('editing-captions')) return;
    document.body.classList.add('editing-captions');
    buildCaptionToolbar();
    decorateEditing();
    // Re-flow the process pile flat now that we're editing (its initial layout
    // ran before this class was set).
    window.dispatchEvent(new Event('resize'));
  };

  if (editingRequested()) enable();
  // Allow toggling on without a reload if the hash is added later.
  window.addEventListener('hashchange', () => { if (editingRequested()) enable(); });
}

// Wire (or re-wire, after a live re-render) the editing affordances on every
// photo/video host: an editable caption, a "Move" button, and a per-step "+".
function decorateEditing() {
  wireEditableCaptions();
  wireEditableTitles();
  wireEditableDescs();
  wireMovers();
  wireDeleters();
  wireStepAdders();
}

// Effective slide positions for a step (photos + reserved empties), used by the
// per-step +/− buttons to know the current count and whether a blank is trailing.
function stepLayout(project, base) {
  const moves = loadPhotoMoves();
  const deleted = loadDeletes();
  const group = window.PHOTOS.map(p => resolveRow(p, moves))
    .filter(p => p.project === project && baseStep(p.step) === base && !deleted.has(p.file));
  return layoutStepSlots(group, reservedFor(project, base));
}

/* The per-step "+" (top-right of every process card, edit mode only): reserve
   one more empty photo slot in this step. That flips a single-photo card into
   the mini-bridge pager (arrows + dots) with a labelled empty slot you can then
   fill by Move-ing a photo into that sub-slot. A "−" on the pager cards removes
   an accidentally-added trailing empty slot again. */
function wireStepAdders() {
  const project = document.body.dataset.project;
  document.querySelectorAll('[data-slot^="process-"]').forEach(slot => {
    if (slot.querySelector(':scope > .step-add-btn')) return;   // idempotent per render
    const base = slot.dataset.slot;

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'step-add-btn';
    add.textContent = '+';
    add.title = 'Add another photo slot to this step';
    add.setAttribute('aria-label', 'Add another photo slot to this step');
    add.addEventListener('click', ev => {
      ev.stopPropagation(); ev.preventDefault();
      setReserved(project, base, stepLayout(project, base).length + 1);
      rerenderPhotos();
      photoToast('Added an empty slot — open a photo’s Move and pick it to fill.');
    });
    slot.appendChild(add);

    // "−" only on the horizontal (pager) cards, to undo an extra empty slot.
    if (!slot.querySelector('.card-pager')) return;
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'step-del-btn';
    del.textContent = '−';
    del.title = 'Remove the empty slot from this step';
    del.setAttribute('aria-label', 'Remove the empty slot from this step');
    del.addEventListener('click', ev => {
      ev.stopPropagation(); ev.preventDefault();
      const arr = stepLayout(project, base);
      if (!arr.length || arr[arr.length - 1] !== null) {
        photoToast('No empty slot to remove — move a photo out of the last slot first.');
        return;
      }
      setReserved(project, base, arr.length - 1);
      // If no empty slots remain, drop the reservation entirely so the step
      // collapses naturally when photos are later moved out.
      if (!stepLayout(project, base).some(x => x === null)) setReserved(project, base, 0);
      rerenderPhotos();
      photoToast('Removed the empty slot.');
    });
    slot.appendChild(del);
  });
}

function wireEditableCaptions() {
  document.querySelectorAll('[data-cap]').forEach(el => {
    if (el.classList.contains('cap-editable')) return;   // idempotent
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'true');
    el.classList.add('cap-editable');
    if (!el.textContent.trim()) el.dataset.empty = '';
    el.addEventListener('focus', () => delete el.dataset.empty);
    el.addEventListener('input', () => {
      const host = el.closest('[data-file]');
      if (!host) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const ov = loadCaptionOverrides();
      ov[host.dataset.file] = text;
      localStorage.setItem(CAPTION_KEY, JSON.stringify(ov));
      const fig = el.closest('.gallery-item');
      if (fig) fig.dataset.caption = text; // keep lightbox in sync
    });
    // Enter commits instead of adding newlines.
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    });
  });
}

/* Make each process card's heading (the .card-head <h4>) editable in #edit,
   just like captions. The edit is stored per-file in localStorage[photoTitles]
   and baked into the label sheet as the row's `title`. Only headings on a card/
   slide that holds a photo (closest [data-file]) are wired — an empty step has
   no row to save the title against. */
function wireEditableTitles() {
  document.querySelectorAll('.card-head h4').forEach(el => {
    if (el.classList.contains('title-editable')) return;   // idempotent
    const host = el.closest('[data-file]');
    if (!host) return;                                     // no photo -> nothing to key on
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'true');
    el.classList.add('title-editable');
    el.title = 'Edit this step heading';
    el.addEventListener('input', () => {
      const h = el.closest('[data-file]');
      if (!h) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const ov = loadTitleOverrides();
      ov[h.dataset.file] = text;
      localStorage.setItem(TITLE_KEY, JSON.stringify(ov));
    });
    // Enter commits instead of adding a newline.
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    });
  });
}

/* Make each process step's description paragraph editable in #edit. Like the
   heading, the edit is stored per-file in localStorage[photoDescs] and baked into
   the label sheet as the row's `desc`. The description is the plain <p> under the
   photo — a pager slide's `.card-desc`, or a single-photo card's non-caption <p>.
   Only paragraphs on a card/slide holding a photo (closest [data-file]) wire up. */
function wireEditableDescs() {
  const paras = [];
  // Pager slides: reuse the description <p>, or add an empty one to fill in.
  document.querySelectorAll('.pager-slide[data-file]').forEach(slide => {
    let p = slide.querySelector('.card-desc');
    if (!p) { p = document.createElement('p'); p.className = 'card-desc'; slide.appendChild(p); }
    paras.push(p);
  });
  // Single-photo cards: the plain <p> that isn't the caption, or add one after it.
  document.querySelectorAll('[data-slot][data-file]').forEach(slot => {
    if (slot.querySelector('.card-pager')) return;   // pager slides handled above
    let p = [...slot.querySelectorAll(':scope > p')].find(x => !x.classList.contains('card-photo-cap'));
    if (!p) {
      p = document.createElement('p'); p.className = 'card-desc';
      const cap = slot.querySelector(':scope > .card-photo-cap');
      if (cap) cap.insertAdjacentElement('afterend', p); else slot.appendChild(p);
    }
    paras.push(p);
  });
  paras.forEach(el => {
    if (el.classList.contains('desc-editable')) return;   // idempotent
    const host = el.closest('[data-file]');
    if (!host) return;
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'true');
    el.classList.add('desc-editable');
    el.title = 'Edit this step description';
    if (!el.textContent.trim()) el.dataset.empty = '';   // show "click to add" hint
    el.addEventListener('focus', () => delete el.dataset.empty);
    el.addEventListener('input', () => {
      const h = el.closest('[data-file]');
      if (!h) return;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const ov = loadDescOverrides();
      ov[h.dataset.file] = text;
      localStorage.setItem(DESC_KEY, JSON.stringify(ov));
    });
    // Enter commits instead of adding a newline.
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
    });
  });
}

function buildCaptionToolbar() {
  const bar = document.createElement('div');
  bar.className = 'cap-toolbar';
  bar.innerHTML = `
    <span class="cap-grip" title="Drag to move" aria-hidden="true">⠿</span>
    <span class="cap-badge">✎ Editing photos</span>
    <button type="button" data-act="copy">Copy label sheet</button>
    <button type="button" data-act="reset">Reset my edits</button>
    <button type="button" data-act="done">Done</button>`;
  document.body.appendChild(bar);
  makeToolbarDraggable(bar);

  bar.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'copy') {
      const text = buildLabelSheetText();
      navigator.clipboard.writeText(text).then(
        () => photoToast('Copied — paste it over js/photos.js to save for good.'),
        () => showCopyFallback(text)
      );
    } else if (act === 'reset') {
      // Clear caption edits, photo moves, and reserved empty slots.
      localStorage.removeItem(CAPTION_KEY);
      localStorage.removeItem(TITLE_KEY);
      localStorage.removeItem(DESC_KEY);
      localStorage.removeItem(MOVES_KEY);
      localStorage.removeItem(PROCSLOTS_KEY);
      localStorage.removeItem(DELETES_KEY);
      photoToast('Your local edits were cleared. Reloading…');
      setTimeout(() => location.reload(), 700);
    } else if (act === 'done') {
      history.replaceState(null, '', location.pathname + location.search);
      location.reload();
    }
  });
}

/* Let the editing toolbar be dragged out of the way. Drag anywhere on the bar
   except the buttons; the position is remembered (localStorage) and re-clamped
   into view on resize. */
const CAP_POS_KEY = 'capToolbarPos';
function clampToolbar(bar, x, y) {
  const w = bar.offsetWidth, h = bar.offsetHeight;
  return [
    Math.max(6, Math.min(x, window.innerWidth - w - 6)),
    Math.max(6, Math.min(y, window.innerHeight - h - 6)),
  ];
}
function placeToolbar(bar, x, y) {
  const [cx, cy] = clampToolbar(bar, x, y);
  bar.style.transform = 'none';
  bar.style.left = cx + 'px';
  bar.style.top = cy + 'px';
  bar.style.bottom = 'auto';
}
function makeToolbarDraggable(bar) {
  try {
    const p = JSON.parse(localStorage.getItem(CAP_POS_KEY) || 'null');
    if (p && typeof p.left === 'number') placeToolbar(bar, p.left, p.top);
  } catch { /* ignore */ }

  let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;   // buttons still click normally
    dragging = true; moved = false;
    const r = bar.getBoundingClientRect();
    ox = r.left; oy = r.top; sx = e.clientX; sy = e.clientY;
    placeToolbar(bar, ox, oy);                // convert from centered to absolute
    bar.classList.add('dragging');
    try { bar.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    e.preventDefault();
  });
  bar.addEventListener('pointermove', e => {
    if (!dragging) return;
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 3) moved = true;
    placeToolbar(bar, ox + (e.clientX - sx), oy + (e.clientY - sy));
  });
  const end = e => {
    if (!dragging) return;
    dragging = false;
    bar.classList.remove('dragging');
    try { bar.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (moved) {
      const r = bar.getBoundingClientRect();
      localStorage.setItem(CAP_POS_KEY, JSON.stringify({ left: r.left, top: r.top }));
    }
  };
  bar.addEventListener('pointerup', end);
  bar.addEventListener('pointercancel', end);
  window.addEventListener('resize', () => {
    if (!bar.style.left) return;
    const r = bar.getBoundingClientRect();
    placeToolbar(bar, r.left, r.top);
  });
}

function photoToast(msg) {
  let t = document.querySelector('.cap-toast');
  if (!t) { t = document.createElement('div'); t.className = 'cap-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

// A toast with an Undo action — used for deletes (longer timeout so there's
// time to click). Undo runs onUndo() and dismisses.
function photoToastUndo(msg, onUndo) {
  let t = document.querySelector('.cap-toast');
  if (!t) { t = document.createElement('div'); t.className = 'cap-toast'; document.body.appendChild(t); }
  t.textContent = msg + ' ';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cap-toast-undo';
  btn.textContent = 'Undo';
  btn.addEventListener('click', () => { t.classList.remove('show'); clearTimeout(t._h); onUndo(); });
  t.appendChild(btn);
  t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 6000);
}

// Regenerate the whole window.PHOTOS array with edited captions AND live moves
// (new project/step) merged in.
function buildLabelSheetText() {
  const overrides = loadCaptionOverrides();
  const titleOverrides = loadTitleOverrides();
  const descOverrides = loadDescOverrides();
  const moves = loadPhotoMoves();
  const deleted = loadDeletes();
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const rows = window.PHOTOS.filter(p => !deleted.has(p.file)).map(p => {
    const r = resolveRow(p, moves);
    const caption = overrides[p.file] != null ? overrides[p.file] : p.caption;
    const titleVal = titleOverrides[p.file] != null ? titleOverrides[p.file] : p.title;
    const descVal = descOverrides[p.file] != null ? descOverrides[p.file] : p.desc;
    const dir = p.dir ? `, dir: "${esc(p.dir)}"` : '';
    const title = titleVal ? `, title: "${esc(titleVal)}"` : '';
    const desc = descVal ? `, desc: "${esc(descVal)}"` : '';
    return `  { file: "${esc(r.file)}", project: "${esc(r.project)}", step: "${esc(r.step)}", caption: "${esc(caption)}"${title}${desc}${dir} },`;
  }).join('\n');
  return `window.PHOTOS = [\n${rows}\n];\n`;
}

/* ---- On-page photo mover ----
   In edit mode each photo/video gets a "Move" button; it opens a small popover
   to pick a new project + slot. Applying records the move (localStorage) and
   re-places photos live — no organizer round-trip, no reload. */
function wireMovers() {
  const managed = new Set((window.PHOTOS || []).map(p => p.file));
  document.querySelectorAll('[data-file]').forEach(host => {
    // Only photos driven by js/photos.js can be moved. (Mini-bridge's pager
    // slides are hand-authored inline and aren't in window.PHOTOS.)
    if (!managed.has(host.dataset.file)) return;
    // Key off the button actually being present: a slot's template is restored
    // on re-render (wiping the button) while any dataset flag would persist.
    if ([...host.children].some(c => c.classList && c.classList.contains('photo-move-btn'))) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-move-btn';
    btn.textContent = '⤢ Move';
    btn.title = 'Move this photo to another project / slot';
    btn.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); openMoveMenu(host, btn); });
    host.appendChild(btn);
  });
}

/* ---- On-page photo delete (#edit) ----
   In edit mode each managed photo/video gets a 🗑 button. Deleting is
   non-destructive: the file is recorded in localStorage[photoDeletes] and
   dropped from the layout + the label sheet, but the file itself stays on disk.
   A toast offers Undo, and "Reset my edits" brings everything back. */
function wireDeleters() {
  const managed = new Set((window.PHOTOS || []).map(p => p.file));
  document.querySelectorAll('[data-file]').forEach(host => {
    if (!managed.has(host.dataset.file)) return;
    if ([...host.children].some(c => c.classList && c.classList.contains('photo-del-btn'))) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-del-btn';
    btn.textContent = '🗑';
    btn.title = 'Remove this photo/video from the site';
    btn.setAttribute('aria-label', 'Remove this photo or video from the site');
    btn.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); deletePhoto(host.dataset.file); });
    host.appendChild(btn);
  });
}

function deletePhoto(file) {
  const set = loadDeletes();
  set.add(file);
  saveDeletes(set);
  closeMoveMenu();
  rerenderPhotos();
  photoToastUndo(`Removed ${shortFile(file)}.`, () => {
    const s = loadDeletes(); s.delete(file); saveDeletes(s);
    rerenderPhotos();
    photoToast('Restored.');
  });
}

function closeMoveMenu() {
  const m = document.querySelector('.photo-move-menu');
  if (m) m.remove();
  document.removeEventListener('click', onMoveAway, true);
}
function onMoveAway(e) {
  if (!e.target.closest('.photo-move-menu') && !e.target.closest('.photo-move-btn')) closeMoveMenu();
}

const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shortFile = f => (f && f.length > 24) ? (f.slice(0, 11) + '…' + f.slice(-9)) : (f || '');

// The process steps a given project's page actually has — read live from the
// DOM for the current page (so numbers + titles match what you see), or from the
// static count map for other projects. Never offers a step the page lacks.
function processStepsFor(project) {
  if (project === document.body.dataset.project) {
    // Number comes from data-slot (stable) — the visible .card-num may already
    // be a rebuilt sub-number like "2.0" once the step is a pager.
    return [...document.querySelectorAll('[data-slot^="process-"]')].map(s => ({
      base: s.dataset.slot,
      num: parseInt(s.dataset.slot.replace('process-', ''), 10),
      title: (s.querySelector('.card-head h4')?.textContent || '').trim(),
    }));
  }
  const n = PROCESS_STEP_COUNTS[project] || 0;
  return Array.from({ length: n }, (_, k) => ({ base: `process-${k + 1}`, num: k + 1, title: '' }));
}

// Build the Slot <select> body for a project: cover, then each step broken into
// its sub-slots (N.0, N.1 …) tagged occupied/empty, plus an "add new" position;
// then gallery (and portrait for personal). curFile lets the current slot show
// "this photo" and stay selected.
function slotOptionsHTML(project, curStep, curFile) {
  const moves = loadPhotoMoves();
  const deleted = loadDeletes();
  const placed = (window.PHOTOS || []).map(p => resolveRow(p, moves))
    .filter(p => p.project === project && !deleted.has(p.file));
  const selAttr = v => v === curStep ? ' selected' : '';
  let html = `<optgroup label="Cover"><option value="cover"${selAttr('cover')}>cover</option></optgroup>`;

  processStepsFor(project).forEach(st => {
    const group = placed.filter(p => baseStep(p.step) === st.base);
    const arr = layoutStepSlots(group, reservedFor(project, st.base));
    const count = Math.max(arr.length, 1);
    const glabel = st.title ? `Step ${st.num} — ${st.title}` : `Step ${st.num}`;
    let opts = '';
    for (let k = 0; k < count; k++) {
      const val = `${st.base}.${k}`;
      const occ = arr[k];
      const mine = occ && occ.file === curFile;
      const tag = mine ? 'this photo' : occ ? ('occupied: ' + shortFile(occ.file)) : 'empty';
      const isSel = val === curStep
        || (mine && (curStep === st.base || stepIndex(curStep) === k));
      opts += `<option value="${val}"${isSel ? ' selected' : ''}>${st.num}.${k} · ${escHtml(tag)}</option>`;
    }
    opts += `<option value="${st.base}.${count}">${st.num}.${count} · add new</option>`;
    html += `<optgroup label="${escHtml(glabel)}">${opts}</optgroup>`;
  });

  html += `<optgroup label="Gallery"><option value="gallery"${selAttr('gallery')}>gallery</option></optgroup>`;
  if (project === 'personal')
    html += `<optgroup label="Personal"><option value="portrait"${selAttr('portrait')}>portrait</option></optgroup>`;
  return html;
}

function openMoveMenu(host, anchor) {
  closeMoveMenu();
  const file = host.dataset.file;
  const moves = loadPhotoMoves();
  const raw = (window.PHOTOS || []).find(p => p.file === file) || { file };
  const cur = resolveRow(raw, moves);

  const pop = document.createElement('div');
  pop.className = 'photo-move-menu';
  pop.innerHTML = `
    <div class="pm-title">Move <code>${escHtml(file)}</code></div>
    <label class="pm-row"><span>Project</span>
      <select data-pm="project">${MOVE_PROJECTS.map(p => `<option value="${p}"${p === cur.project ? ' selected' : ''}>${p}</option>`).join('')}</select></label>
    <label class="pm-row"><span>Slot</span>
      <select data-pm="step">${slotOptionsHTML(cur.project, cur.step, file)}</select></label>
    <div class="pm-actions">
      <button type="button" data-pm-act="apply">Move here</button>
      <button type="button" data-pm-act="cancel">Cancel</button>
    </div>`;
  document.body.appendChild(pop);

  // Position under the button, kept on-screen.
  const r = anchor.getBoundingClientRect();
  const w = 280, h = 210;
  pop.style.top = Math.max(8, Math.min(r.bottom + 8, window.innerHeight - h - 8)) + 'px';
  pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';

  // Changing the project rebuilds the slot list from that project's real steps.
  const stepSel = pop.querySelector('[data-pm="step"]');
  pop.querySelector('[data-pm="project"]').addEventListener('change', e => {
    stepSel.innerHTML = slotOptionsHTML(e.target.value, null, file);
  });

  pop.querySelector('[data-pm-act="cancel"]').addEventListener('click', closeMoveMenu);
  pop.querySelector('[data-pm-act="apply"]').addEventListener('click', () => {
    const project = pop.querySelector('[data-pm="project"]').value;
    const step = pop.querySelector('[data-pm="step"]').value;
    closeMoveMenu();
    applyMove(file, project, step);
  });
  // Defer so this same click doesn't immediately close the menu.
  setTimeout(() => document.addEventListener('click', onMoveAway, true), 0);
}

function applyMove(file, project, step) {
  const moves = loadPhotoMoves();
  const raw = (window.PHOTOS || []).find(p => p.file === file);
  // Back to its original slot? Drop the override instead of storing a no-op.
  if (raw && raw.project === project && raw.step === step) delete moves[file];
  else moves[file] = { project, step };
  savePhotoMoves(moves);
  rerenderPhotos();
  // Pretty label: "process-5.2" -> "step 5.2", others stay as-is.
  const m = PROC_RE.exec(step);
  const pretty = m ? ('step ' + m[1] + (m[2] != null ? '.' + m[2] : '')) : step;
  const gone = project !== document.body.dataset.project;
  photoToast(gone
    ? `Moved to ${project} / ${pretty} — it now lives on that project's page.`
    : `Moved to ${pretty}.`);
}

function showCopyFallback(text) {
  const wrap = document.createElement('div');
  wrap.className = 'cap-fallback';
  wrap.innerHTML = `<div class="cap-fallback-inner">
    <p>Copy this and paste it over <code>js/photos.js</code>:</p>
    <textarea readonly></textarea>
    <button type="button">Close</button></div>`;
  wrap.querySelector('textarea').value = text;
  wrap.querySelector('button').addEventListener('click', () => wrap.remove());
  wrap.addEventListener('click', e => { if (e.target === wrap) wrap.remove(); });
  document.body.appendChild(wrap);
  wrap.querySelector('textarea').select();
}

/* ---- Auto-pull videos dropped into videos/<project>/ ----
   The site can't rely on the browser writing files, so trimmed clips are just
   downloaded and dragged into videos/<project-id>/. On a project page this fetches
   that folder's directory listing (the local python http.server provides one) and
   injects any video it finds as a gallery row — so it renders, and is movable /
   re-captionable in #edit like any other photo. On a static host with no directory
   listing this simply no-ops; bake the rows via "Copy label sheet" for deploy. */
async function initVideoFolder() {
  const project = document.body.dataset.project;
  if (!project || !Array.isArray(window.PHOTOS)) return;
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;   // no listing on a real host
  const dir = 'videos/' + project;
  let html;
  try {
    const res = await fetch(dir + '/', { cache: 'no-store' });
    if (!res.ok) return;
    html = await res.text();
  } catch { return; }
  const found = [];
  const re = /href="([^"?#]+)"/gi;
  let m;
  while ((m = re.exec(html))) {
    let f = m[1];
    if (f.startsWith('/') || f.includes('/')) continue;   // skip parent link + subdirs
    f = decodeURIComponent(f);
    if (VIDEO_RE.test(f)) found.push(f);
  }
  found.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  let added = 0;
  found.forEach(f => {
    if (window.PHOTOS.some(p => p.file === f)) return;     // already a managed row
    window.PHOTOS.push({ file: f, project, step: 'gallery', caption: '', dir });
    added++;
  });
  if (added && typeof rerenderPhotos === 'function') rerenderPhotos();
}

/* ---- Goals checklist (about page) ----
   Native checkboxes whose checked state is remembered per-position in this
   browser (localStorage), so ticking a goal survives a reload. Keyed by index —
   fine for the placeholder list; safe to re-key once the real goals are written. */
const GOALS_KEY = 'aboutGoals';
function initGoals() {
  const list = document.querySelector('[data-goals]');
  if (!list) return;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(GOALS_KEY) || '[]'); } catch { saved = []; }
  const boxes = [...list.querySelectorAll('input[type="checkbox"]')];
  // Goals are display-only on the live site — visitors can't tick them off.
  // Only in edit mode (#edit) are they interactive, so the owner can mark
  // progress in their own browser (remembered per-position via localStorage).
  const editable = editingRequested();
  boxes.forEach((box, i) => {
    if (saved[i]) box.checked = true;
    box.disabled = !editable;
    if (!editable) return;
    box.addEventListener('change', () => {
      const state = boxes.map(b => b.checked);
      localStorage.setItem(GOALS_KEY, JSON.stringify(state));
    });
  });
}

/* ---- Personal photo slots (hero portrait + about-page photo) ----
   A slot is any element with data-personal-slot="hero|about". Its chosen photo
   (a file from the "personal" set in js/photos.js) is remembered in this browser.
   In edit mode (#edit) each slot gets a "+" button that opens a picker of the
   personal photos; clicking one fills the slot instantly. */
const PERSONAL_SLOTS_KEY = 'personalSlots';
const PERSONAL_ROTATE_MS = 5000;   // how long each photo shows before cross-fading
// Baked-in picks — deploy-safe and browser-independent. An #edit selection in
// localStorage[personalSlots] overrides these per-browser; clearing a slot in
// #edit reverts it to the default here. To change the site's photos for
// everyone, edit these arrays (filenames live in images/).
const PERSONAL_DEFAULTS = {
  hero:  ['IMG_6901.jpg'],
  about: ['IMG_4567_Original.jpg', 'IMG_6243.jpg', 'IMG_7858.jpg', 'IMG_7737.jpg', 'IMG_5021.jpg'],
};
// Per-photo crop nudges for slots. object-fit is cover; a centered crop is right
// for most, but a few tall portraits need the crop lifted to keep faces in frame.
const PERSONAL_OBJECT_POS = {
  'IMG_7737.jpg': 'center 32%',   // portrait in a wide box — raise crop to center the two figures
};
function objectPosFor(file) { return PERSONAL_OBJECT_POS[file] || ''; }
function loadPersonalSlots() {
  try { return JSON.parse(localStorage.getItem(PERSONAL_SLOTS_KEY) || '{}'); }
  catch { return {}; }
}
function savePersonalSlots(o) { localStorage.setItem(PERSONAL_SLOTS_KEY, JSON.stringify(o)); }

// A slot's chosen photos, always as an array. Back-compat: an older single
// string value (one filename) is normalized to a one-element array.
function slotFilesFor(slotName) {
  const v = loadPersonalSlots()[slotName];
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === 'string' && v) return [v];
  return (PERSONAL_DEFAULTS[slotName] || []).slice();
}

// The personal photos offered in the picker: the "personal" rows from photos.js
// that are images (skip video clips).
function personalPhotoFiles() {
  return (window.PHOTOS || [])
    .filter(p => p.project === 'personal' && !isVideoFile(p.file))
    .map(p => p.file);
}

function renderPersonalSlot(slot) {
  const name = slot.dataset.personalSlot;
  const ph = slot.querySelector('.portrait-ph');
  let files = slotFilesFor(name);
  // No pick yet: hero falls back to its baked images/portrait.jpg.
  if (!files.length && name === 'hero') files = ['portrait.jpg'];

  // Stop any rotation from a previous render before re-laying-out.
  if (slot._rotTimer) { clearInterval(slot._rotTimer); slot._rotTimer = null; }
  // Drop any progress bar from a previous render — it's rebuilt below to match
  // the current photo count. The bar lives in a wrapper alongside the slot, so
  // look there too.
  const prevWrap = slot.parentElement && slot.parentElement.classList.contains('slot-progress-wrap')
    ? slot.parentElement : slot;
  prevWrap.querySelectorAll('.slot-progress').forEach(el => el.remove());

  if (!files.length) {
    // Empty (about slot with no pick): show its placeholder.
    slot.querySelectorAll('.portrait-img').forEach(i => i.remove());
    if (ph) ph.classList.add('show');
    slot.classList.add('slot-empty');
    return;
  }

  slot.classList.remove('slot-empty');
  if (ph) ph.classList.remove('show');

  // Two stacked <img> layers so we can cross-fade between photos. A single
  // photo just uses the front layer (no rotation).
  let layers = [...slot.querySelectorAll('.portrait-img')];
  while (layers.length < 2) {
    const im = document.createElement('img');
    im.className = 'portrait-img';
    slot.insertBefore(im, ph || null);
    layers.push(im);
  }
  layers.slice(2).forEach(i => i.remove());      // drop any strays
  layers = layers.slice(0, 2);
  const [front, back] = layers;

  front.alt = name === 'hero' ? 'Evan Lam' : '';
  back.alt = '';
  back.setAttribute('aria-hidden', 'true');
  // Reset display — an earlier failed load (e.g. the missing portrait.jpg
  // fallback) may have hidden a layer; a fresh pick must un-hide it.
  front.style.display = '';
  back.style.display = '';

  let idx = 0;
  front.style.objectPosition = objectPosFor(files[0]);
  front.style.opacity = '1';
  back.style.opacity = '0';
  front.onerror = () => { front.style.display = 'none'; if (ph) ph.classList.add('show'); };
  front.onload = () => { front.style.display = ''; if (ph) ph.classList.remove('show'); };
  setImg(front, 'images/' + files[0], SIZES.slot);

  // One photo, or reduced-motion preference → no rotation.
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (files.length < 2 || reduce) return;

  // Story-style progress bar: one segment per photo, sitting in the gap just
  // above the frame. The active segment fills over the dwell time so you can see
  // which photo you're on and when it will advance. The frame clips its overflow
  // for the cross-fade, so the bar lives in a wrapper as the slot's sibling —
  // that lets it sit above the photo rather than overlaying it.
  let wrap = slot.parentElement && slot.parentElement.classList.contains('slot-progress-wrap')
    ? slot.parentElement : null;
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'slot-progress-wrap';
    slot.parentNode.insertBefore(wrap, slot);
    wrap.appendChild(slot);
  }
  const bar = document.createElement('div');
  bar.className = 'slot-progress';
  bar.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < files.length; i++) {
    const seg = document.createElement('span');
    seg.className = 'slot-progress-seg';
    const fill = document.createElement('span');
    fill.className = 'slot-progress-fill';
    seg.appendChild(fill);
    bar.appendChild(seg);
  }
  wrap.insertBefore(bar, slot);
  // Paint the bar for a given active photo: segments before it are full,
  // the active one animates 0→100% over the dwell, later ones are empty.
  const paintProgress = (active) => {
    const fills = bar.querySelectorAll('.slot-progress-fill');
    fills.forEach((fill, i) => {
      if (i < active) {
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(1)';
      } else if (i === active) {
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(0)';
        void fill.offsetWidth;   // reflow so the fill restarts from empty
        fill.style.transition = 'transform ' + PERSONAL_ROTATE_MS + 'ms linear';
        fill.style.transform = 'scaleX(1)';
      } else {
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(0)';
      }
    });
  };
  paintProgress(0);

  let showingFront = true;
  slot._rotTimer = setInterval(() => {
    idx = (idx + 1) % files.length;
    const incoming = showingFront ? back : front;
    const outgoing = showingFront ? front : back;
    const nextSrc = 'images/' + files[idx];
    // Load the next photo into the hidden layer FIRST, then cross-fade. Fading a
    // layer up before its new src has decoded shows the layer's stale image and
    // pops to the new one mid-fade — the glitch. Waiting for load/decode means
    // the incoming layer already shows the right photo when its opacity ramps up.
    let faded = false;
    const fade = () => {
      if (faded) return;        // run once — load and complete can both fire
      faded = true;
      incoming.style.opacity = '1';
      outgoing.style.opacity = '0';
      showingFront = !showingFront;
      paintProgress(idx);       // advance the bar in step with the cross-fade
    };
    incoming.style.objectPosition = objectPosFor(files[idx]);
    setImg(incoming, nextSrc, SIZES.slot);
    incoming.decode().then(fade, fade);   // don't stall the rotation on a bad file
  }, PERSONAL_ROTATE_MS);
}

function initPersonalSlots() {
  const slots = [...document.querySelectorAll('[data-personal-slot]')];
  if (!slots.length) return;
  slots.forEach(renderPersonalSlot);
  if (editingRequested()) enablePersonalEditing();
  window.addEventListener('hashchange', () => { if (editingRequested()) enablePersonalEditing(); });
}

function enablePersonalEditing() {
  document.querySelectorAll('[data-personal-slot]').forEach(slot => {
    if (slot.querySelector(':scope > .personal-add-btn')) return;   // idempotent
    slot.classList.add('slot-editable');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'personal-add-btn';
    btn.textContent = '+';
    btn.title = 'Pick a photo from your personal set';
    btn.setAttribute('aria-label', 'Pick a photo from your personal set');
    btn.addEventListener('click', ev => {
      ev.stopPropagation(); ev.preventDefault();
      openPersonalPicker(slot.dataset.personalSlot);
    });
    slot.appendChild(btn);
  });
}

function openPersonalPicker(slotName) {
  document.querySelector('.personal-picker')?.remove();
  const files = personalPhotoFiles();
  const selected = new Set(slotFilesFor(slotName));
  const overlay = document.createElement('div');
  overlay.className = 'personal-picker';
  const grid = files.length
    ? files.map(f => `<button type="button" class="pp-item${selected.has(f) ? ' selected' : ''}" data-file="${escHtml(f)}"><img src="images/${escHtml(f)}" loading="lazy" decoding="async" alt="" /><span class="pp-check" aria-hidden="true">✓</span></button>`).join('')
    : `<p class="pp-empty">No personal photos found in js/photos.js.</p>`;
  overlay.innerHTML = `
    <div class="pp-panel" role="dialog" aria-label="Pick personal photos">
      <div class="pp-head"><h3>Pick photos</h3><button type="button" class="pp-close" aria-label="Close">✕</button></div>
      <p class="pp-hint">Tap to select one or more. The box cross-fades between the photos you pick.</p>
      <div class="pp-grid">${grid}</div>
      <div class="pp-foot"><span class="pp-count"></span><button type="button" class="pp-clear">Clear all</button><button type="button" class="pp-done">Done</button></div>
    </div>`;
  document.body.appendChild(overlay);

  const applyLive = () => {
    const map = loadPersonalSlots();
    const arr = [...selected];
    if (arr.length) map[slotName] = arr; else delete map[slotName];
    savePersonalSlots(map);
    document.querySelectorAll(`[data-personal-slot="${slotName}"]`).forEach(renderPersonalSlot);
    enablePersonalEditing();
    const c = overlay.querySelector('.pp-count');
    if (c) c.textContent = arr.length ? `${arr.length} selected` : '';
  };

  const close = () => overlay.remove();
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('.pp-close').addEventListener('click', close);
  overlay.querySelector('.pp-done').addEventListener('click', () => {
    close();
    photoToast(selected.size ? 'Photos saved to this browser.' : 'Photo removed — saved to this browser.');
  });
  overlay.querySelector('.pp-clear').addEventListener('click', () => {
    selected.clear();
    overlay.querySelectorAll('.pp-item.selected').forEach(i => i.classList.remove('selected'));
    applyLive();
  });
  overlay.querySelectorAll('.pp-item').forEach(item => {
    item.addEventListener('click', () => {
      const f = item.dataset.file;
      if (selected.has(f)) { selected.delete(f); item.classList.remove('selected'); }
      else { selected.add(f); item.classList.add('selected'); }
      applyLive();
    });
  });
  applyLive();   // initialize the "N selected" count
}

/* ---- Load the rest of the page's pictures before anyone reaches them ----
   Once what's on screen has loaded, the remaining photos come in top to bottom,
   three at a time, so they're ready by the time you scroll there. The web copies
   are small enough that a whole project page is a couple of MB. On the home page
   the project covers follow, so opening a project shows its cover right away.
   Skipped when the visitor's browser asks to save data. */
function initMediaPrefetch() {
  if (saveData()) return;
  const settle = img => new Promise(res => {
    if (img.complete && img.naturalWidth) return res();
    img.addEventListener('load', res, { once: true });
    img.addEventListener('error', res, { once: true });
    setTimeout(res, 8000);
  });
  const run = async () => {
    const jobs = [...document.querySelectorAll('img[loading="lazy"]')].map(img => () => {
      img.loading = 'eager';
      return settle(img);
    });
    if (document.body.dataset.page === 'projects') {
      document.querySelectorAll('.work-grid img.thumb-img').forEach(t => jobs.push(() => {
        const pre = new Image();
        setImg(pre, t.dataset.src || t.getAttribute('src'), SIZES.cover);
        return settle(pre);
      }));
    }
    const worker = async () => { while (jobs.length) await jobs.shift()(); };
    await Promise.all([worker(), worker(), worker()]);
  };
  const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 300));
  if (document.readyState === 'complete') soon();
  else window.addEventListener('load', soon, { once: true });
}

/* ---- boot ---- */
document.addEventListener('DOMContentLoaded', () => {
  injectLayout();
  initScrollHeader();
  initDropdowns();
  initReveal();
  initFilters();
  initWorkFilters();
  initWorkCovers();
  initPhotos();
  initGallery();
  initModelViewer();
  initProcessStory();    // pages marked data-layout="story"
  initProcessPile();
  initCardPagers();
  initCaptionEditor();
  initVideoFolder();
  initGoals();
  initPersonalSlots();
  initMediaPrefetch();   // bring in the rest of the photos early
});
