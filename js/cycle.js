/* Front page "Selected work": every few seconds the big project slides out to the left,
   the next one slides in along the top and its bottom left corner pulls out to fill the spot,
   and a new one comes in from below. The steps are timed in css/cycle.css.
   It runs on its own. It only rests while it is off screen, the tab is hidden, or a
   keyboard user is on a card. With reduced motion it stays on the first three. */
(() => {
  const stage = document.querySelector('.cycle-stage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...stage.children], N = cards.length, EVERY = 6800, OUT = 1500;
  let at = 0, seen = false, held = false, timer = 0;
  const bars = document.createElement('div');
  bars.className = 'cycle-bars';
  bars.setAttribute('aria-hidden', 'true');
  bars.style.setProperty('--every', EVERY + 'ms');
  bars.innerHTML = '<i></i>'.repeat(N);
  stage.after(bars);
  const card = i => cards[i % N];

  const put = (el, slot) => {
    el.classList.remove('s0', 's1', 's2', 'out', 'mid');
    if (slot) el.classList.add(slot);
    const live = /^s/.test(slot);
    el.tabIndex = live ? 0 : -1;
    el.setAttribute('aria-hidden', String(!live));
  };
  const turn = () => {
    const old = card(at);
    put(old, 'out');
    for (let k = 1; k < 4; k++) put(card(at + k), 's' + (k - 1));
    at = (at + 1) % N;
    const next = card(at);
    next.classList.add('mid');                              // small, in the corner; then it enlarges
    const grow = e => {                                     // only once the slide is really over, even if the browser stutters
      if (e && (e.target !== next || !/^(left|top)$/.test(e.propertyName))) return;
      next.removeEventListener('transitionend', grow);
      clearTimeout(late);
      next.classList.remove('mid');
    };
    const late = setTimeout(grow, 2500);                    // in case the slide never reports back
    next.addEventListener('transitionend', grow);
    setTimeout(() => put(old, ''), OUT);
    card(at + 3).querySelector('img').loading = 'eager';   // the next one in is ready before it shows
  };
  const plan = () => {
    clearTimeout(timer);
    [...bars.children].forEach(b => b.classList.remove('run'));
    if (!seen || held || document.hidden) return;
    bars.offsetWidth;                                       // so the line starts again from empty
    bars.children[at].classList.add('run');
    timer = setTimeout(() => { turn(); plan(); }, EVERY);
  };

  stage.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); plan(); });
  stage.addEventListener('focusout', () => { held = false; plan(); });
  document.addEventListener('visibilitychange', plan);
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; plan(); }, { threshold: .35 }).observe(stage);
})();
