'use strict';
const samples = {
  cinderella:'王子に誘われて、シンデレラは踊りました。その足取りの軽いこと！　ごちそうが並んでも、王子はシンデレラに夢中でした。',
  duckling:'つぎの日、みんなでお堀に、ぽちゃん。あの子も、すい、すい、すい。「まあ、なんて上手！　七面鳥じゃないわ。わたしの子よ！」'
};
const dialog = document.querySelector('dialog');
const audio = dialog.querySelector('audio');
const direct = dialog.querySelector('.direct');
const preview = document.querySelector('.preview');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let visible = false;
let resumePreview = !motion.matches && !navigator.connection?.saveData;

// Play silently on first view. Respect manual pauses and never restart sound on scroll.
function syncPreview() {
  if (document.fullscreenElement || preview.webkitDisplayingFullscreen) return;
  if (!visible || document.hidden || dialog.open) {
    if (!preview.paused) {
      resumePreview = preview.muted && !motion.matches && !navigator.connection?.saveData;
      preview.pause();
    }
  } else if (resumePreview && preview.muted && !preview.ended && !motion.matches) {
    resumePreview = false;
    preview.play().catch(() => {}); // Native controls remain usable if autoplay is blocked.
  }
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    syncPreview();
  }, {threshold: [0, .35]});
  observer.observe(preview);
}
preview.addEventListener('play', () => { resumePreview = false; });
document.addEventListener('visibilitychange', syncPreview);
document.addEventListener('fullscreenchange', syncPreview);
for (const link of document.querySelectorAll('[data-audio]')) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.showModal) return;
    e.preventDefault();
    const book = link.dataset.audio;
    document.querySelector('#clip-title').textContent = document.querySelector('#'+book+' h3').textContent;
    document.querySelector('#excerpt').textContent = document.getElementById(book + "-text")?.content.textContent ?? samples[book];
    direct.hidden = true;
    audio.src = direct.href = link.href;
    dialog.showModal();
    syncPreview();
    audio.play().catch(() => { if (dialog.open) direct.hidden = false; });
  });
}
dialog.addEventListener('close', () => { audio.pause(); audio.currentTime = 0; syncPreview(); });
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
window.addEventListener('pagehide', () => { audio.pause(); preview.pause(); });

// Simple links stay usable without JavaScript or automatic redirection.
const menus = document.querySelectorAll('.languages');
function closeMenusOutside(event) {
  for (const menu of menus) {
    if (!menu.contains(event.target)) menu.open = false;
  }
}
document.addEventListener('click', closeMenusOutside);
document.addEventListener('focusin', closeMenusOutside);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of menus) {
    if (!menu.open) continue;
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
