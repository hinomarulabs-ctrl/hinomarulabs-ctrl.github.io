(() => {
  const picker = document.querySelector('.languages');
  const toggle = picker.querySelector('summary');
  function dismiss(event) {
    if (!picker.contains(event.target)) picker.open = false;
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.open) {
      picker.open = false;
      toggle.focus();
    }
  });
})();
