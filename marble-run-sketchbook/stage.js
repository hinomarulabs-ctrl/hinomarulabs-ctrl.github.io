const stageSwitch = document.querySelector('.switch');
const languageMenu = document.querySelector('.languages');
document.addEventListener('click', event => {
  if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
});
languageMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languageMenu.open) {
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  }
});
const stageButtons = Array.from(stageSwitch.querySelectorAll('button'));
const viewer = document.getElementById('game-view');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeFilm = viewer.querySelector('.film:not([hidden])');
let viewerInSight = false;
let previewPending = true;

function showStage(stage) {
  const nextFilm = document.getElementById('view-' + stage);
  if (nextFilm === activeFilm) return;
  activeFilm = nextFilm;
  previewPending = true;
  for (const button of stageButtons) {
    const selected = button.dataset.view === stage;
    const film = document.getElementById('view-' + button.dataset.view);
    const video = film.querySelector('video');
    if (!selected && !film.hidden && video.controls) {
      video.pause();
      video.controls = false;
      video.load();
      film.querySelector('.watch').hidden = false;
    }
    button.setAttribute('aria-pressed', String(selected));
    film.hidden = !selected;
    document.getElementById('intro-' + button.dataset.view).hidden = !selected;
  }
}

function playVideo(video, focusPlayer) {
  video.controls = true;
  if (focusPlayer) video.focus({ preventScroll: true });
  video.play().catch(() => {
    // If the browser blocks scripted playback, its native play button is available.
  });
}

function playFilm({ focusPlayer = false } = {}) {
  previewPending = false;
  activeFilm.querySelector('.watch').hidden = true;
  playVideo(activeFilm.querySelector('video'), focusPlayer);
}

function updatePreview() {
  const video = activeFilm.querySelector('video');
  if (!viewerInSight || document.hidden) {
    if (!video.paused && !video.ended) {
      video.pause();
      previewPending = true;
    }
  } else if (previewPending && !reducedMotion.matches) {
    playFilm();
  }
}

for (const film of document.querySelectorAll('.film')) {
  const watch = film.querySelector('.watch');
  film.querySelector('video').controls = false;
  watch.hidden = false;
  watch.addEventListener('click', () => playFilm({ focusPlayer: true }));
}

stageSwitch.hidden = false;
for (const button of stageButtons) {
  button.addEventListener('click', () => {
    showStage(button.dataset.view);
    updatePreview();
  });
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === viewer) {
      viewerInSight = entry.intersectionRatio >= 0.25;
    } else if (entry.intersectionRatio < 0.25) {
      entry.target.pause();
    }
  }
  updatePreview();
}, { threshold: 0.25 });
observer.observe(viewer);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const video of document.querySelectorAll('.world-grid video')) video.pause();
  }
  updatePreview();
});
document.addEventListener('play', event => {
  const playing = event.target;
  if (!(playing instanceof HTMLVideoElement) || playing.paused) return;
  for (const video of document.querySelectorAll('video')) {
    if (video !== playing && !video.paused) video.pause();
  }
}, true);

for (const link of document.querySelectorAll('.scene-link')) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const card = link.closest('article');
    const scene = card.querySelector('.scene');
    let video = scene.querySelector('video');
    if (!video) {
      const image = scene.querySelector('img');
      video = document.querySelector('#view-' + link.dataset.film + ' video').cloneNode(false);
      video.poster = image.src;
      image.replaceWith(video);
      observer.observe(video);
    }
    video.currentTime = 0;
    video.scrollIntoView({ block: 'nearest' });
    playVideo(video, true);
  });
}
