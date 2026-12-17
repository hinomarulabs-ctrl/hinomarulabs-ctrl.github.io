const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const languages = document.querySelector('.lang');
const expanded = () => menu.getAttribute('aria-expanded') === 'true';
const setMenu = open => menu.setAttribute('aria-expanded', String(open));
menu.hidden = false;
menu.addEventListener('click', () => setMenu(!expanded()));
nav.addEventListener('click', () => setMenu(false));
function dismissMenus(event) {
  if (!event.target.closest('.menu, #nav')) setMenu(false);
  if (!languages.contains(event.target)) languages.open = false;
}
document.addEventListener('click', dismissMenus);
document.addEventListener('focusin', dismissMenus);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  } else if (expanded()) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:760px)').addEventListener('change', () => setMenu(false));

const rail = document.querySelector('.rail');
const shots = [...rail.querySelectorAll('a')];
const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
document.querySelectorAll('[data-slide]').forEach(button => {
  button.addEventListener('click', () => {
    const step = shots[1].offsetLeft - shots[0].offsetLeft;
    const dir = Number(button.dataset.slide);
    const end = rail.scrollWidth - rail.clientWidth;
    let next = rail.scrollLeft + step * dir;
    if (dir < 0 && rail.scrollLeft <= 1) next = end;
    if (dir > 0 && rail.scrollLeft >= end - 1) next = 0;
    rail.scrollTo({ left: next, behavior: smooth() });
  });
});

const dialog = document.querySelector('dialog');
const image = document.getElementById('expanded');
const title = document.getElementById('expanded-title');
const modes = [...dialog.querySelectorAll('button[data-mode]')];
let index = 0;
let mode;

function displayShot() {
  const link = shots[index];
  const altMode = mode !== link.dataset.mode;
  image.src = altMode ? link.href.replace(/\.webp$/, '-alt.webp') : link.href;
  image.alt = link.querySelector('img').alt;
  title.textContent = link.querySelector('span').textContent;
  modes.forEach(button => button.setAttribute('aria-pressed', String(mode === button.dataset.mode)));
}
function stepBy(step) {
  index = (index + step + shots.length) % shots.length;
  displayShot();
}
shots.forEach((link, i) => link.addEventListener('click', event => {
  if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  index = i;
  mode = link.dataset.mode;
  displayShot();
  dialog.showModal();
}));
modes.forEach(button => button.addEventListener('click', () => {
  mode = button.dataset.mode;
  displayShot();
}));
dialog.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => stepBy(Number(button.dataset.step)));
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') stepBy(-1);
  if (event.key === 'ArrowRight') stepBy(1);
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
let start;
image.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
image.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) stepBy(dx < 0 ? 1 : -1);
  start = null;
}, { passive: true });
