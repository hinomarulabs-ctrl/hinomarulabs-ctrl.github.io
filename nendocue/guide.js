(() => {
  const get = id => document.getElementById(id);
  const assets = new URL('assets/', document.currentScript.src);
  const labels = get('guide').dataset;
  const listenLabel = get('listen').querySelector('span').textContent;
  const lang = document.documentElement.lang;
  const voicePrefix = lang === 'ja' ? '' : lang + '-';
  const languages = document.querySelector('.languages');
  document.addEventListener('click', event => {
    if (languages.open && !languages.contains(event.target)) languages.open = false;
  });
  languages.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languages.open) {
      languages.open = false;
      languages.querySelector('summary').focus();
    }
  });
  const links = Array.from(document.querySelectorAll('[data-project]'));
  links.forEach(link => { link.hash = 'guide-' + link.dataset.project; });
  const recipes = Array.from(document.querySelectorAll('[data-recipe]'));
  const guides = Object.fromEntries(recipes.map(recipe => [
    recipe.dataset.recipe,
    {
      name: links.find(link => link.dataset.project === recipe.dataset.recipe).querySelector('span').textContent.trim(),
      steps: Array.from(recipe.querySelectorAll('li'), item => ({
        frame: item.dataset.frame,
        text: item.textContent
      }))
    }
  ]));
  const audio = new Audio();
  audio.preload = 'none';
  let project = 'snail';
  let current = 0;
  let revision = 0;
  let playing = false;

  function stop() {
    revision++;
    playing = false;
    audio.pause();
    get('listen').querySelector('span').textContent = listenLabel;
  }

  function render() {
    stop();
    const guide = guides[project];
    const step = guide.steps[current];
    const photo = get('step-image');
    photo.src = new URL('art/' + step.frame + '.webp', assets).href;
    photo.alt = labels.photo.replace('{name}', guide.name).replace('{text}', step.text);
    get('project-name').textContent = guide.name;
    get('step-count').textContent = labels.step.replace('{n}', current + 1).replace('{total}', guide.steps.length);
    get('step-text').textContent = step.text;
    get('prev').disabled = current === 0;
    get('next').disabled = current === guide.steps.length - 1;
    get('voice-status').textContent = '';
  }

  function choose(id, move) {
    project = id;
    current = 0;
    get('step-list').open = false;
    render();
    if (move) {
      const section = get('guide');
      section.tabIndex = -1;
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start'});
    }
  }

  function readHash() {
    const found = links.find(link => link.hash === location.hash);
    if (found) {
      choose(found.dataset.project, true);
      return;
    }
    const written = recipes.find(recipe => '#steps-' + recipe.dataset.recipe === location.hash);
    if (written) {
      choose(written.dataset.recipe, false);
      get('step-list').open = true;
      written.querySelector('h3').focus({preventScroll: true});
      written.scrollIntoView({block: 'start'});
      return;
    }
    stop();
  }

  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    choose(link.dataset.project, true);
  }));
  window.addEventListener('hashchange', readHash);
  get('prev').addEventListener('click', () => { if (current > 0) { current--; render(); } });
  get('next').addEventListener('click', () => { if (current + 1 < guides[project].steps.length) { current++; render(); } });
  get('listen').addEventListener('click', async () => {
    if (playing) { stop(); return; }
    const request = ++revision;
    playing = true;
    get('voice-status').textContent = '';
    get('listen').querySelector('span').textContent = labels.stop;
    audio.src = new URL('audio/' + voicePrefix + project + '-' + (current + 1) + '.mp3', assets).href;
    try { await audio.play(); } catch {
      if (request !== revision) return;
      stop();
      get('voice-status').textContent = labels.error;
    }
  });
  audio.addEventListener('ended', stop);
  window.addEventListener('pagehide', stop);
  choose(project, false);
  readHash();
})();
