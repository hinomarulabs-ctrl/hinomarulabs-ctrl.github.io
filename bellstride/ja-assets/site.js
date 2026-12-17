'use strict';

const isEnglish = document.documentElement.lang === 'en';
const assetRoot = new URL('.', document.currentScript.src);

// Use clean directory URLs on the web, explicit filenames for local previews.
if (location.protocol !== 'file:') {
  for (const link of document.querySelectorAll('a[hreflang]')) {
    link.href = new URL('.', link.href).href;
  }
}

const menu = document.querySelector('.menu');
const links = document.querySelector('#links');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
matchMedia('(max-width:950px)').addEventListener('change', () => setMenu(false));

// Only the most recent playback request owns the button state.
let playing = null;
let errorTimeout;
const errorBox = document.querySelector('#sound-error');
function stopCue() {
  if (!playing) return;
  const {audio, button} = playing;
  playing = null;
  button.setAttribute('aria-pressed', 'false');
  audio.pause();
}
function playCue(button) {
  const stop = playing?.button === button;
  stopCue();
  if (stop) return;
  errorBox.textContent = '';
  const audio = new Audio(new URL(button.dataset.sound + '.wav', assetRoot).href);
  playing = {button, audio};
  button.setAttribute('aria-pressed', 'true');
  audio.addEventListener('ended', () => {
    if (playing?.audio === audio) stopCue();
  }, {once:true});
  audio.play().catch(() => {
    if (playing?.audio !== audio) return;
    stopCue();
    errorBox.textContent = isEnglish
      ? 'Could not play this sound. Please try again.'
      : '音を再生できませんでした。もう一度お試しください。';
    clearTimeout(errorTimeout);
    errorTimeout = setTimeout(() => { errorBox.textContent = ''; }, 4000);
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopCue(); });
window.addEventListener('pagehide', stopCue);
document.querySelectorAll('button[data-sound]').forEach((button, index) => {
  const wave = button.querySelector('.wave');
  const count = index === 0 ? 27 : 46;
  for (let i = 0; i < count; i++) {
    const bar = document.createElement('b');
    const t = i / count;
    const envelope = Math.sin(Math.PI * Math.sqrt(t)) ** 2;
    const amplitude = Math.abs(Math.sin(1.8 * i + index) * Math.cos(.37 * i + index));
    bar.style.setProperty('--h', (10 + (15 + 80 * amplitude) * envelope) + '%');
    bar.style.setProperty('--delay', (-i * .13) + 's');
    wave.append(bar);
  }
  button.addEventListener('click', () => playCue(button));
});

const modes = document.querySelectorAll('.modes button');
const minus = document.querySelector('#minus');
const plus = document.querySelector('#plus');
const timeline = document.querySelector('#timeline');
const output = document.querySelector('output');
let mode = modes[0];
let rounds = Number(mode.dataset.rounds);
function time(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + String(seconds % 60).padStart(2, '0');
}
function updatePlan() {
  const work = Number(mode.dataset.work);
  const rest = Number(mode.dataset.rest);
  const preparation = 10;
  const total = preparation + rounds * work + (rounds - 1) * rest;
  modes.forEach(choice => choice.setAttribute('aria-pressed', String(choice === mode)));
  minus.disabled = rounds === 1;
  plus.disabled = rounds === 99;
  document.querySelector('#rounds').textContent = rounds;
  document.querySelector('#work').textContent = time(work);
  document.querySelector('#rest').textContent = time(rest);
  const label = document.createElement('span');
  label.className = 'sr';
  label.textContent = isEnglish
    ? mode.textContent + ', ' + rounds + (rounds === 1 ? ' round' : ' rounds') + ', total time '
    : mode.textContent + '、' + rounds + 'ラウンドの合計時間';
  output.replaceChildren(label, time(total));
  const segments = document.createDocumentFragment();
  function segment(duration) {
    const block = document.createElement('span');
    block.style.flexGrow = duration;
    segments.append(block);
  }
  segment(preparation);
  for (let i = 0; i < rounds; i++) {
    if (i !== 0) segment(rest);
    segment(work);
  }
  timeline.replaceChildren(segments);
}
modes.forEach(button => button.addEventListener('click', () => {
  mode = button;
  rounds = Number(mode.dataset.rounds);
  updatePlan();
}));
minus.addEventListener('click', () => { rounds--; updatePlan(); });
plus.addEventListener('click', () => { rounds++; updatePlan(); });
updatePlan();
