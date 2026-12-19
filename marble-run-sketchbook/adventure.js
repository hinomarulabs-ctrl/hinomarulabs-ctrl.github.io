const language = document.querySelector('.languages');
const toggle = document.querySelector('#toggle');
const links = document.querySelector('#links');
const choices = [...document.querySelectorAll('.choices a')];
const scenes = [...document.querySelectorAll('.theater article')];
const watch = document.querySelector('.watch');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active, visible = false, manuallyPaused = false;

function menu(open) {
  links.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) language.open = false;
}
toggle.hidden = false;
toggle.addEventListener('click', event => {
  const open = !links.classList.contains('open');
  menu(open);
  if (open && event.detail === 0) links.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!links.contains(event.target) && event.target !== toggle) menu(false);
  if (!language.contains(event.target)) language.open = false;
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
  if (!language.contains(event.target)) language.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (language.open) {
    language.open = false;
    language.querySelector('summary').focus();
  } else if (links.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});

function playback() {
  if (!active || document.fullscreenElement) return;
  if (document.hidden || !visible) active.pause();
  else if (!manuallyPaused && !reduced.matches) active.play().catch(() => {});
}
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target !== active) continue;
    visible = entry.intersectionRatio >= 0.35;
    playback();
  }
}, {threshold: [0, 0.35]});

function showPlayer() {
  const top = document.querySelector('#worlds').getBoundingClientRect().top;
  const bottom = active.getBoundingClientRect().bottom;
  if (top >= -20 && bottom <= innerHeight) return;
  // Keep the stage selector in view when space permits.
  const offset = top - 12;
  window.scrollBy(0, Math.min(active.getBoundingClientRect().top - 12, Math.max(offset, bottom - innerHeight + 18)));
}

function select(id) {
  const scene = scenes.find(el => el.id === id);
  if (!scene || active === scene.querySelector('video')) return;
  if (active) {
    observer.unobserve(active);
    active.pause();
  }
  visible = manuallyPaused = false;
  active = scene.querySelector('video');
  scenes.forEach(el => el.hidden = el !== scene);
  choices.forEach(a => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  observer.observe(active);
}
for (const scene of scenes) {
  const video = scene.querySelector('video');
  video.addEventListener('pause', () => {
    if (video === active && visible && !document.hidden) manuallyPaused = true;
  });
  video.addEventListener('play', () => {
    if (video === active) manuallyPaused = false;
  });
}
for (const a of choices) {
  a.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(a.hash.slice(1));
    if (location.protocol !== 'file:') history.replaceState(null, '', a.hash);
    if (active.getBoundingClientRect().bottom > innerHeight) showPlayer();
  });
}
watch.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showPlayer();
  active.play().catch(() => {});
});
document.addEventListener('visibilitychange', playback);
reduced.addEventListener('change', () => reduced.matches ? active.pause() : playback());
window.addEventListener('hashchange', () => select(location.hash.slice(1)));
select(location.hash.slice(1));
if (!active) select('workshop');
document.documentElement.classList.add('enhanced');
