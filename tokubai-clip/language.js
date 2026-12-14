// The disclosure and all language links also work without JavaScript.
const languages = document.querySelector('.languages');
document.addEventListener('click', event => {
  if (!languages.contains(event.target)) languages.open = false;
});
document.addEventListener('focusin', event => {
  if (!languages.contains(event.target)) languages.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languages.open) {
    languages.open = false;
    languages.querySelector('summary').focus();
  }
});
