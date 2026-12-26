const languages = document.querySelector('.languages');
document.addEventListener('click', event => {
  if (!languages.contains(event.target)) languages.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
languages.addEventListener('focusout', event => {
  if (event.relatedTarget && !languages.contains(event.relatedTarget)) languages.open = false;
});

const sound = document.querySelector('.sample audio');
const listen = document.querySelector('.listen');
const label = listen.querySelector('span');
const sampleLabel = label.textContent;
const seconds = listen.querySelector('strong');
function showSeconds() {
  const left = 5 - Math.floor(sound.currentTime);
  seconds.textContent = left > 0 ? listen.dataset.remaining.replace('%', left) : listen.dataset.close;
}
function showPlayback(playing) {
  seconds.hidden = !playing;
  if (playing) showSeconds();
  listen.classList.toggle('playing', playing);
  label.textContent = playing ? listen.dataset.stop : sampleLabel;
}
sound.addEventListener('timeupdate', showSeconds);
sound.addEventListener('playing', () => showPlayback(true));
sound.addEventListener('pause', () => showPlayback(false));
sound.addEventListener('ended', () => {
  sound.pause();
  showPlayback(false);
});
listen.addEventListener('click', async () => {
  if (!sound.paused && !sound.ended) {
    sound.pause();
    sound.currentTime = 0;
    return;
  }
  try {
    sound.currentTime = 0;
    await sound.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      listen.hidden = true;
      sound.hidden = false;
    }
  }
});
window.addEventListener('pagehide', () => sound.pause());
sound.hidden = true;
listen.hidden = false;

const viewer = document.querySelector('.viewer');
if (typeof viewer.showModal === 'function') {
  const links = [...document.querySelectorAll('.theme-gallery a')];
  const picture = viewer.querySelector('img');
  let current = 0;
  function displayTheme(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    viewer.querySelector('h2').textContent = link.closest('figure').querySelector('h3').textContent;
    viewer.querySelector('.viewer-controls span').textContent = (current + 1) + ' / ' + links.length;
  }
  links.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      displayTheme(index);
      viewer.showModal();
    });
  });
  viewer.querySelectorAll('[data-move]').forEach(button => {
    button.addEventListener('click', () => displayTheme(current + Number(button.dataset.move)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') displayTheme(current - 1);
    if (event.key === 'ArrowRight') displayTheme(current + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
