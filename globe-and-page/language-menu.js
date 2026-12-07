const languageMenu = document.querySelector('.language-menu');

if (languageMenu) {
  const trigger = languageMenu.querySelector('summary');

  document.addEventListener('click', event => {
    if (languageMenu.open && !languageMenu.contains(event.target)) {
      languageMenu.open = false;
    }
  });

  languageMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languageMenu.open) {
      event.preventDefault();
      languageMenu.open = false;
      trigger.focus();
    }
  });

  languageMenu.addEventListener('focusout', event => {
    if (event.relatedTarget && !languageMenu.contains(event.relatedTarget)) {
      languageMenu.open = false;
    }
  });
}
