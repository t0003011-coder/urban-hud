(() => {
  'use strict';
  const shade = document.getElementById('shade');
  const title = document.getElementById('title');
  const message = document.getElementById('message');
  const eyebrow = document.getElementById('eyebrow');
  const accept = document.getElementById('accept');
  let active = false;

  function emit(action) {
    if (window.cef && typeof window.cef.emit === 'function') window.cef.emit('urban:dialog:action', String(action));
  }
  function show(type) {
    const reward = Number(type) === 2;
    title.textContent = 'Лёха';
    eyebrow.textContent = 'ЮЖНЫЙ ВОКЗАЛ · NPC';
    message.textContent = reward
      ? 'Отличная работа! Паспорт уже готов. Забирай награду за выполненное задание.'
      : 'Здорово! Чтобы начать жизнь в городе, тебе нужно оформить паспорт. Я подскажу, куда обратиться.';
    accept.textContent = reward ? 'ПОЛУЧИТЬ НАГРАДУ' : 'НАЧАТЬ ЗАДАНИЕ';
    active = true;
    shade.classList.add('visible');
    shade.setAttribute('aria-hidden', 'false');
  }
  function close() { if (active) emit(0); }
  accept.addEventListener('click', () => { if (active) emit(1); });
  document.getElementById('cancel').addEventListener('click', close);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:dialog:show', show);
    window.cef.on('urban:dialog:hide', () => {
      active = false;
      shade.classList.remove('visible');
      shade.setAttribute('aria-hidden', 'true');
    });
  }

  // Browser preview only: lets the GitHub Pages link show the design.
  // In the game CEF, the dialog remains hidden until Pawn sends the show event.
  if (new URLSearchParams(window.location.search).get('preview') === '1') {
    show(1);
  }
})();
