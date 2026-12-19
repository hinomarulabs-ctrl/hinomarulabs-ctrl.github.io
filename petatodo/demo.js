(() => {
  const menu = document.querySelector('.languages');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const demo = document.querySelector('.demo');
  const surface = demo.querySelector('.surface');
  const place = demo.querySelector('.place');
  const list = document.querySelector('.order ol');
  const output = document.querySelector('.order output');
  const notes = [...surface.querySelectorAll('.note')].map((button, id) => {
    const x = Number(button.style.getPropertyValue('--x'));
    const y = Number(button.style.getPropertyValue('--y'));
    const row = list.querySelector(`[data-task="${id}"]`).closest('li');
    return {button, id, row, x, y, start: {x, y}, title: button.querySelector('.task').textContent};
  });

  let selection = null;
  let drag = null;
  let order = notes.slice();
  const clamp = value => Math.max(0, Math.min(value, 1));
  // Match priorityLevel and BoardData.ranked in lib/src/model.dart.
  const level = value => Math.min(5, Math.floor(value * 5) + 1);
  const score = n => level(n.x) + level(n.y);
  const rank = (a, b) => score(b) - score(a) || level(b.y) - level(a.y) || a.id - b.id;

  function announce() {
    output.textContent = order.map((note, i) => (i + 1) + '. ' + note.title).join(', ');
  }

  function draw() {
    for (const note of notes) {
      note.button.style.setProperty('--x', note.x);
      note.button.style.setProperty('--y', note.y);
    }
    const next = notes.slice().sort(rank);
    if (next.every((note, i) => note === order[i])) return;
    const old = next.map(note => note.row.getBoundingClientRect());
    next.forEach((note, index) => {
      note.button.querySelector('.rank').textContent = index + 1;
      note.row.querySelector('.num').textContent = index + 1;
      list.append(note.row);
    });
    order = next;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    order.forEach((note, i) => {
      const rect = note.row.getBoundingClientRect();
      const dx = old[i].left - rect.left;
      const dy = old[i].top - rect.top;
      note.row.getAnimations().forEach(animation => animation.cancel());
      if (dx || dy) note.row.animate([
        {transform: `translate(${dx}px,${dy}px)`}, {transform: 'none'}
      ], {duration: 210, easing: 'ease-out'});
    });
  }

  function select(note) {
    selection = note;
    place.hidden = !note;
    if (note) demo.classList.add('used');
    for (const item of notes) {
      item.button.setAttribute('aria-pressed', String(item === note));
      item.row.classList.toggle('active', item === note);
    }
  }

  function move(note, x, y) {
    note.x = clamp(x);
    note.y = clamp(y);
    draw();
  }

  // Use the note centre as the reference when tapping a destination.
  function bounds(note) {
    const area = surface.getBoundingClientRect();
    const size = note.button.offsetWidth;
    return {x: area.left + size / 2, y: area.bottom - size / 2,
      width: area.width - size, height: area.height - size};
  }

  demo.addEventListener('click', event => {
    if (!selection || event.target.closest('.note')) return;
    const area = bounds(selection);
    move(selection, (event.clientX - area.x) / area.width, (area.y - event.clientY) / area.height);
    select(null);
    announce();
  });

  for (const note of notes) {
    const {button, row} = note;
    let moved = false;
    const toggle = () => select(selection === note ? null : note);
    row.querySelector('button').addEventListener('click', () => {
      if (drag) return;
      toggle();
      if (selection) button.focus({preventScroll: true});
    });
    button.addEventListener('click', event => {
      if (!drag && (!moved || event.detail === 0)) toggle();
      moved = false;
    });
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      moved = false;
      button.setPointerCapture(event.pointerId);
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY,
        origin: {x: note.x, y: note.y}, area: bounds(note)};
    });
    button.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) {
        select(null);
        moved = true;
        demo.classList.add('used');
        button.classList.add('moving');
      }
      move(note, drag.origin.x + dx / drag.area.width, drag.origin.y - dy / drag.area.height);
    });
    function end(event) {
      if (drag?.id !== event.pointerId) return;
      if (event.type !== 'pointerup') move(note, drag.origin.x, drag.origin.y);
      drag = null;
      button.classList.remove('moving');
      if (moved) announce();
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type, end);
    button.addEventListener('keydown', event => {
      if (drag) return;
      const delta = {ArrowUp:[0,1], ArrowDown:[0,-1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[event.key];
      if (event.key === 'Escape') select(null);
      if (!delta) return;
      event.preventDefault();
      demo.classList.add('used');
      select(null);
      move(note, note.x + delta[0] / 5, note.y + delta[1] / 5);
      announce();
    });
  }
  document.querySelector('.restart').addEventListener('click', () => {
    if (drag) return;
    select(null);
    demo.classList.remove('used');
    for (const note of notes) Object.assign(note, note.start);
    draw();
    announce();
  });
})();
