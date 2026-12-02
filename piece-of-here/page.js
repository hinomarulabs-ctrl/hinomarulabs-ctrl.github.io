const artboard = document.getElementById('country-example');
const picker = document.querySelector('.country-picker');
picker.hidden = false;
const buttons = picker.querySelectorAll('button');
for (const button of buttons) {
  button.addEventListener('click', () => {
    const place = button.dataset.place;
    const sample = button.dataset;
    artboard.dataset.place = place;
    const mapImage = document.getElementById('map-image');
    const detailImage = document.getElementById('detail-image');
    mapImage.src = '/piece-of-here/assets/' + sample.map + '.webp';
    mapImage.alt = sample.mapAlt;
    detailImage.src = '/piece-of-here/assets/' + sample.photo + '.webp';
    detailImage.alt = sample.photoAlt;
    document.getElementById('detail-note').textContent = sample.note;
    document.getElementById('print-lead').textContent = sample.lead;
    document.getElementById('country-ja').textContent = sample.name;
    const englishName = document.getElementById('country-en');
    englishName.textContent = sample.english;
    englishName.hidden = sample.english === sample.name;
    for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
  });
}
const dialog = document.getElementById('example-dialog');
const trigger = document.getElementById('show-example');
if (typeof dialog.showModal === 'function') {
  const cardImage = dialog.querySelector('.card-preview img');
  const cardStatus = dialog.querySelector('.card-status');
  const showCard = () => { cardStatus.hidden = true; };
  cardImage.addEventListener('load', showCard);
  cardImage.addEventListener('error', () => {
    cardStatus.querySelector('[role="status"]').textContent = cardStatus.dataset.error;
    cardStatus.querySelector('a').hidden = false;
  });
  if (cardImage.complete && cardImage.naturalWidth) showCard();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        cardImage.loading = 'eager';
        observer.disconnect();
      }
    }, {rootMargin: '180px'});
    observer.observe(trigger.closest('section'));
  }
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', dialog.id);
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cardImage.loading = 'eager';
    dialog.showModal();
  });
  document.getElementById('close-example').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const languageMenu = document.querySelector('.language-menu');
document.addEventListener('click', event => {
  if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
});
languageMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languageMenu.open) {
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  }
});
