(() => {
  // A local HTML preview has no web server to resolve directory indexes.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[hreflang][href$="/"]').forEach(link => {
      link.href = new URL('index.html', link.href).href;
    });
  }

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  const language = document.querySelector('.language');
  function showMenu(open) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) language.open = false;
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    showMenu(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  language.addEventListener('toggle', () => {
    if (language.open) showMenu(false);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) showMenu(false);
    if (!language.contains(event.target)) language.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
    if (!language.contains(event.target)) language.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (language.open) {
      language.open = false;
      language.querySelector('summary').focus();
    } else if (nav.classList.contains('is-open')) {
      showMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:820px)').addEventListener('change', () => showMenu(false));

  const list = document.querySelector('.tabs');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.hash));
  let current = 1;
  function select(index) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === current));
      tab.tabIndex = i === current ? 0 : -1;
      panels[i].hidden = i !== current;
    });
  }
  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index);
      // Keep the controls and a preview together when selected at the viewport edge.
      if (list.getBoundingClientRect().bottom > window.innerHeight / 2) {
        list.scrollIntoView({block:'start'});
      }
    });
    tab.addEventListener('keydown', event => {
      const keys = { ArrowLeft: index-1, ArrowRight: index+1, Home: 0, End: tabs.length-1, ' ': index };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      select(keys[event.key]);
      tabs[current].focus();
    });
  });
  document.querySelectorAll('.paging button').forEach((button, index) => {
    button.addEventListener('click', () => {
      select(current + (index ? 1 : -1));
      panels[current].scrollIntoView({block:'nearest'});
    });
  });
  function applyHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (panels.includes(target)) {
      select(panels.indexOf(target));
      list.scrollIntoView();
    } else if (target.matches('.answers details')) {
      target.open = true;
    }
  }
  document.documentElement.classList.add('js');
  select(current);
  applyHash();
  window.addEventListener('hashchange', applyHash);

  const dialog = document.querySelector('dialog');
  if (dialog.showModal) {
    document.querySelectorAll('.zoom').forEach((link, index) => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        dialog.querySelector('strong').textContent = tabs[index].textContent;
        const img = dialog.querySelector('img');
        img.src = link.href;
        img.alt = panels[index].querySelector('img').alt;
        dialog.showModal();
      });
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
})();
