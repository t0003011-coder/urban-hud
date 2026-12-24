(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  let active = false;
  const clean = value => String(value == null ? '' : value).replace(/\{[0-9a-fA-F]{6}\}/g, '').trim();
  function close() {
    stage.classList.add('hidden');
    $('passport').classList.add('hidden');
    $('license').classList.add('hidden');
    active = false;
    if (window.cef && typeof window.cef.emit === 'function') window.cef.emit('urban:document:close');
  }
  $('close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (active && e.key === 'Escape') close(); });

  function setText(id, value, fallback='—') { $(id).textContent = clean(value) || fallback; }
  function setPortrait(id, value) {
    const node = $(id);
    node.innerHTML = '';
    const url = clean(value);
    if (/^https?:\/\//i.test(url)) {
      const img = document.createElement('img'); img.src = url; img.alt = 'Фото владельца'; node.appendChild(img);
    } else {
      const span = document.createElement('span'); span.textContent = 'ФОТО'; node.appendChild(span);
    }
  }
  function show(type, surname, firstname, patronymic, place, issued, nickname, a, b, c, d) {
    stage.classList.remove('hidden'); active = true;
    const isPassport = type === 'passport';
    $('passport').classList.toggle('hidden', !isPassport);
    $('license').classList.toggle('hidden', isPassport);
    if (isPassport) {
      setText('surname', surname); setText('firstname', firstname); setText('patronymic', patronymic);
      setText('birthplace', place, 'г. ЮЖНЫЙ'); setText('issued', '28.04.2009');
      setText('serial', 'UR ' + String(nickname || '000000').toUpperCase().slice(0,12));
      setText('signature', (firstname || ' ') + ' ' + (surname || ' '), '________________');
      setText('birth', '—');
    } else {
      setText('l-surname', surname); setText('l-firstname', firstname); setText('l-patronymic', patronymic);
      setText('l-number', 'UR-' + String(nickname || '000000').toUpperCase().slice(0,12));
      setText('l-issued', '28.04.2009'); setText('l-expiry', '28.05.2009'); setText('l-birth', '—');
      setText('cat-a', a); setText('cat-b', b); setText('cat-c', c); setText('cat-d', d);
    }
    setPortrait('portrait', ''); setPortrait('license-photo', '');
  }
  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:document:show', show);
  } else {
    // Browser preview only: sample values, no server interaction.
    show('passport','ИВАНОВ','ИВАН','ИВАНОВИЧ','г. ЮЖНЫЙ','28.04.2009','123456');
  }
})();