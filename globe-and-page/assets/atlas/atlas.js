const menu = document.querySelector('.menuButton');
const links = document.querySelector('#navLinks');
const languages = document.querySelector('.language-menu');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  links.classList.remove('pop');
}
menu.addEventListener('click', () => {
  languages.open = false;
  menu.setAttribute('aria-expanded', String(links.classList.toggle('pop')));
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) closeMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('pop')) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('nav')) closeMenu();
});
matchMedia('(max-width:880px)').addEventListener('change', closeMenu);

const scenes = [...document.querySelectorAll('.scenes img')];
const caption = document.querySelector('[aria-live]');
let selected = 0;
async function changeScene(step) {
  selected = (selected + step + scenes.length) % scenes.length;
  const next = scenes[selected];
  if (!next.src) next.src = next.dataset.src;
  try {
    await next.decode();
  } catch {
    if (next === scenes[selected]) selected = scenes.findIndex(img => img.classList.contains('current'));
    return;
  }
  if (next !== scenes[selected]) return;
  scenes.forEach(img => img.classList.toggle('current', img === next));
  caption.querySelector('b').textContent = '0' + (selected + 1) + ' / 0' + scenes.length;
  caption.querySelector('.country').textContent = next.dataset.country;
  caption.querySelector('.place').textContent = next.dataset.place;
}
document.querySelectorAll('.sceneControls button').forEach((btn,i) =>
  btn.addEventListener('click', () => changeScene(i ? 1 : -1))
);

const preview = document.querySelector('#preview');
const toggle = document.querySelector('.toggleVideo');
const modal = document.querySelector('dialog');
const player = modal.querySelector('video');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let requested = !reducedMotion.matches;
let onScreen = false;

function showPlaybackState() {
  const playing = !preview.paused;
  toggle.toggleAttribute('data-playing', playing);
  toggle.setAttribute('aria-label', playing ? toggle.dataset.pause : toggle.dataset.play);
}

function updatePlayback() {
  if (requested && onScreen && !document.hidden && !modal.open) {
    preview.muted = true;
    preview.play().catch(showPlaybackState);
  } else {
    preview.pause();
  }
}

preview.addEventListener('play', showPlaybackState);
preview.addEventListener('pause', showPlaybackState);
toggle.addEventListener('click', () => {
  requested = preview.paused;
  updatePlayback();
});
reducedMotion.addEventListener('change', () => {
  requested = !reducedMotion.matches;
  updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  updatePlayback();
}).observe(preview);

document.querySelector('.expandVideo').addEventListener('click', () => {
  modal.showModal();
  updatePlayback();
  if (!player.src) player.src = preview.currentSrc || preview.src;
  player.currentTime = preview.currentTime;
  player.play().catch(() => { /* Native controls remain available. */ });
});
modal.addEventListener('click', e => {
  if (e.target !== player) modal.close();
});
modal.addEventListener('close', () => {
  player.pause();
  preview.currentTime = player.ended ? 0 : player.currentTime;
  updatePlayback();
});

// Directory indexes are resolved automatically only when served over HTTP.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('.language-menu a')) {
    link.href = new URL('index.html', link.href).href;
  }
}
