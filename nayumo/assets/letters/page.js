const menus = document.querySelectorAll('header details');
function closeMenus(event) {
  for (const menu of menus) {
    if (!menu.open) continue;
    if (event.key === 'Escape') {
      menu.querySelector('summary').focus();
    } else if (menu.contains(event.target) && (event.type !== 'click' || !event.target.closest('a'))) {
      continue;
    }
    menu.open = false;
  }
}
document.addEventListener('click', closeMenus);
document.addEventListener('focusin', closeMenus);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenus(event);
});

function showLinkedQuestion() {
  if (location.hash === '#ai') document.querySelector('#ai').open = true;
}
showLinkedQuestion();
window.addEventListener('hashchange', showLinkedQuestion);

const preview = document.querySelector('dialog');
for (const button of document.querySelectorAll('[data-preview]')) {
  button.addEventListener('click', () => {
    const image = preview.querySelector('img');
    preview.querySelector('h2').textContent = button.dataset.title;
    image.src = './assets/letters/' + button.dataset.preview + '.webp';
    image.alt = button.dataset.alt;
    preview.showModal();
  });
}
preview.addEventListener('click', event => {
  if (event.target === preview) preview.close();
});
