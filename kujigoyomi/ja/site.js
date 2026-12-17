(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#menu');
  function setMenu(show) {
    menu.setAttribute('aria-expanded', String(show));
    nav.classList.toggle('visible', show);
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('visible')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('visible')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.querySelector('header').addEventListener('focusout', e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });

  const zoom = document.querySelector('#zoom');
  if (typeof zoom.showModal === 'function') {
    const large = zoom.querySelector('img');
    document.querySelectorAll('.examples a').forEach(link => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        large.src = link.href;
        large.alt = link.querySelector('img').alt;
        zoom.querySelector('strong').textContent = link.querySelector('.caption').textContent;
        zoom.showModal();
        zoom.scrollTop = 0;
      });
    });
    zoom.querySelector('button').addEventListener('click', () => zoom.close());
    zoom.addEventListener('click', e => {
      if (e.target === zoom || e.target === large) zoom.close();
    });
  }
  document.documentElement.classList.add('enhanced');

  const english = document.documentElement.lang === 'en';
  const guide = english ? {
    '大安': ['Taian', 'One of six days in the traditional Rokuyō cycle, Taian is a popular choice for weddings and other celebrations.'],
    '一粒万倍日': ['Ichiryū Manbaibi', 'The name evokes a single seed growing into a harvest ten thousand times its size. People often choose this day to start something small they hope will grow.'],
    '天赦日': ['Tenshanichi', 'Tradition holds that heaven forgives all things on this day. It’s a time for fresh starts.'],
    '寅の日': ['Tora no Hi', 'The tiger is said to travel a great distance and return in a single day. That image of a safe return makes Tiger Day a popular choice for starting a trip or buying a wallet.'],
    '巳の日': ['Mi no Hi', 'Snake Day is associated with Benzaiten, a goddess of fortune and the arts. Some people mark it by making a wish for prosperity.'],
    '己巳の日': ['Tsuchino-to-mi', 'Earth Snake Day comes once every 60 days. It holds special significance for people who honor Benzaiten, a goddess of fortune and the arts.'],
    '辰の日': ['Tatsu no Hi', 'The rising dragon symbolizes strength and progress. Some people choose Dragon Day to take the next step in their work or studies.'],
    '甲子の日': ['Kinoe-ne', 'Wood Rat Day begins the traditional 60-day cycle. It’s a symbolic time to start a new habit.'],
    '不成就日': ['Fujōju-bi', 'In Japanese tradition, plans begun on this day may be hard to complete. It can coincide with a lucky day.']
  } : {
    '大安': ['たいあん', '「大いに安し」という意味の六曜の一つ。結婚式や開業など、お祝いの日取りに親しまれています。'],
    '一粒万倍日': ['いちりゅうまんばいび', '一粒の種が万倍に実るというたとえから、小さな一歩を踏み出すのによいとされる日です。'],
    '天赦日': ['てんしゃにち', '天がすべてのものをゆるすと伝えられ、新しいことを始める節目に選ばれてきた日です。'],
    '寅の日': ['とらのひ', '虎は千里を行って千里を帰るという言い伝えから、旅立ちや財布の新調に選ばれる日です。'],
    '巳の日': ['みのひ', '十二支の巳は、財福や芸能の神様である弁財天と縁が深いとされ、金運を願う日として親しまれています。'],
    '己巳の日': ['つちのとみのひ', '巳の日のうち、十干の「己」と重なる、60日に一度の日。弁財天の縁日として知られています。'],
    '辰の日': ['たつのひ', '力強く昇る龍にちなみ、仕事や学びなど、前に進めたいことの節目に選ばれる日です。'],
    '甲子の日': ['きのえねのひ', '干支の組み合わせの最初にあたり、60日に一度巡る日。新しい習慣を始める節目とされています。'],
    '不成就日': ['ふじょうじゅび', '物事が成就しにくいと伝わる注意日です。吉日と重なることもあります。']
  };
  const root = document.querySelector('#upcoming');
  const data = window.kujigoyomi;
  const day = 86400000;
  const jstOffset = 9 * 3600000;
  let lastIndex, timer;
  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function render(index) {
    const upcoming = [];
    if (data && index >= 0) {
      for (let i = index; i < data.days.length && upcoming.length < 4; i++) {
        const notes = data.labels.filter((_, bit) => data.days[i] & (1 << bit));
        if (!notes.some(n => n !== '不成就日')) continue;
        const date = new Date(data.start + i * day);
        const label = english
          ? date.toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'})
          : (date.getUTCMonth() + 1) + '月' + date.getUTCDate() + '日';
        const weekday = english
          ? date.toLocaleDateString('en-US', {weekday: 'short', timeZone: 'UTC'})
          : '日月火水木金土'[date.getUTCDay()];
        upcoming.push({date, label, weekday, notes, today: i === index});
      }
    }
    document.querySelector('.hint').hidden = !upcoming.length;
    if (!upcoming.length) return;
    const row = element('div', '', 'choices');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', english ? 'Choose a lucky day' : '吉日を選ぶ');
    const info = element('div', '', 'meaning');
    info.setAttribute('aria-live', 'polite');
    info.setAttribute('aria-atomic', 'true');
    function select(item) {
      upcoming.forEach(d => d.button.setAttribute('aria-pressed', String(d === item)));
      const date = element('time');
      date.dateTime = item.date.toISOString().slice(0, 10);
      const year = item.date.getUTCFullYear();
      const prefix = english
        ? (item.today ? 'Today · ' : '') + year
        : (item.today ? '今日　' : '') + year + '年';
      date.append(element('small', prefix), item.label,
        element('span', english ? ' ' + item.weekday : '（' + item.weekday + '）'));
      const list = element('dl');
      for (const name of item.notes) {
        const [reading, body] = guide[name];
        const title = element('dt');
        if (name === '不成就日') title.append(element('span', english ? 'Caution' : '注意日'));
        if (english) {
          const kanji = element('small', name);
          kanji.lang = 'ja';
          title.append(reading, ' ', kanji);
        } else {
          const ruby = element('ruby', name);
          ruby.append(element('rt', reading));
          title.append(ruby);
        }
        list.append(title, element('dd', body));
      }
      info.replaceChildren(date, list);
    }
    upcoming.forEach(item => {
      const button = element('button', item.label);
      button.append(element('span', english ? ' ' + item.weekday : '（' + item.weekday + '）'));
      button.addEventListener('click', () => select(item));
      item.button = button;
      row.append(button);
    });
    select(upcoming[0]);
    root.replaceChildren(row, info);
  }
  const fallback = root.firstElementChild;
  function refresh() {
    const now = Date.now() + jstOffset;
    const index = data ? Math.floor((now - data.start) / day) : -1;
    if (index !== lastIndex) {
      root.replaceChildren(fallback);
      render(index);
      lastIndex = index;
    }
    clearTimeout(timer);
    timer = setTimeout(refresh, day - (now % day) + 100);
  }
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', refresh);
})();
