'use strict';

const mast = document.querySelector('.mast');
const menu = mast.querySelector('.menu');
function setMenu(open) {
  mast.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? menu.dataset.close : menu.dataset.open);
}
menu.hidden = false;
menu.addEventListener('click', event => {
  const open = !mast.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) mast.querySelector('nav a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!mast.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.documentElement.classList.add('enhanced');

// Each link points to a complete section, also available without JavaScript.
function createTabs(list, onSelect, onDirectLink) {
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.hash));

  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      panels[i].hidden = index !== i;
    });
  }

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
      if (location.protocol !== 'file:') history.replaceState(null, '', tab.hash);
      onSelect?.(panels[i]);
    });
    tab.addEventListener('keydown', event => {
      const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1, ' ': i }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const next = tabs[(target + tabs.length) % tabs.length];
      next.focus({preventScroll: true});
      next.click();
    });
  });

  function fromLink() {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index === -1) return;
    select(index);
    onDirectLink?.();
    list.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  select(0);
  fromLink();
  window.addEventListener('hashchange', fromLink);
  return {
    next() {
      const index = panels.findIndex(panel => !panel.hidden);
      select((index + 1) % panels.length);
    }
  };
}

createTabs(document.querySelector('.tabs'));
const walk = document.querySelector('.walk');
const steps = walk.querySelector('.steps');
const toggle = walk.querySelector('.playback');
const ring = walk.querySelector('.step-ring');
const circle = ring.querySelector('circle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let autoplay = !reducedMotion.matches;
let inView = false;
let clock;

const guide = createTabs(steps, panel => {
  // Manual selection starts a fresh, paused six-second interval.
  setAutoplay(false);
  if (clock) resetClock();
  const top = steps.getBoundingClientRect().top;
  const bottom = panel.querySelector('figure').getBoundingClientRect().bottom;
  if (top < 0 || bottom > window.innerHeight) {
    steps.scrollIntoView({block: 'start'});
  }
}, () => {
  setAutoplay(false);
  if (clock) resetClock();
});

function updateClock() {
  if (!clock) return;
  if (autoplay && inView && !document.hidden) clock.play();
  else clock.pause();
}

function setAutoplay(enabled) {
  autoplay = enabled;
  toggle.classList.toggle('playing', enabled);
  toggle.querySelector('span').textContent = enabled ? toggle.dataset.pause : toggle.dataset.play;
  toggle.setAttribute('aria-label', enabled ? toggle.dataset.pauseLabel : toggle.dataset.playLabel);
  updateClock();
}

function resetClock() {
  clock?.cancel();
  steps.querySelector('[aria-selected="true"] span').append(ring);
  const length = 2 * Math.PI * circle.r.baseVal.value + 'px';
  circle.style.strokeDasharray = length;
  // The ring itself is the clock, so pausing also preserves the time remaining.
  clock = circle.animate([{strokeDashoffset: length}, {strokeDashoffset: '0px'}], {
    duration: 6000, fill: 'both'
  });
  clock.onfinish = event => {
    if (event.target !== clock || !autoplay || !inView || document.hidden) return;
    guide.next();
    resetClock();
  };
  updateClock();
}

if ('IntersectionObserver' in window && circle.animate) {
  toggle.hidden = false;
  ring.removeAttribute('hidden');
  setAutoplay(autoplay);
  resetClock();
  toggle.addEventListener('click', () => setAutoplay(!autoplay));
  walk.addEventListener('focusin', event => {
    if (!toggle.contains(event.target)) setAutoplay(false);
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) setAutoplay(false);
  });
  document.addEventListener('visibilitychange', updateClock);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.4;
    if (inView) {
      // Preload the remaining screens only when the guide is being viewed.
      walk.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
    }
    updateClock();
  }, {threshold: 0.4});
  observer.observe(walk);
}

// Directory links need an explicit file name when previewing from disk.
if (location.protocol === 'file:') {
  document.querySelectorAll('.foot a[lang]:not([aria-current])').forEach(link => {
    link.href += 'index.html';
  });
}

// Keep the existing measurement ID, and don't count local previews.
if (location.hostname === 'hinomaru-labs.com') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-PELSTPYCRK');
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-PELSTPYCRK';
  document.head.append(script);
}
