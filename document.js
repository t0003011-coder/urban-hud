(() => {
  'use strict';

  const root = document.getElementById('documents');
  const passport = document.getElementById('passport');
  const license = document.getElementById('license');
  const closeButton = document.getElementById('close');

  function text(field, value) {
    document.querySelectorAll('[data-field="' + field + '"]').forEach((node) => {
      node.textContent = value == null ? '' : String(value);
    });
  }

  function setPhoto(value) {
    ['passPhoto', 'licensePhoto'].forEach((id) => {
      const node = document.getElementById(id);
      if (!node) return;
      if (value) {
        node.style.backgroundImage = 'url("' + String(value).replace(/"/g, '%22') + '")';
        node.textContent = '';
      } else {
        node.style.backgroundImage = '';
        node.textContent = 'ФОТО';
      }
    });
  }

  function setCategories(values) {
    const grid = document.getElementById('categoryGrid');
    const allowed = ['A', 'B', 'C', 'D'];
    const active = Array.isArray(values) ? values : [];

    // Отображаем только категории со статусом «Получена».
    // «Справка», «Не получена» и «Изъята» не создают ячейку.
    const obtained = allowed.filter((category, index) => {
      const status = String(active[index] == null ? '' : active[index])
        .trim()
        .toLocaleLowerCase('ru-RU');
      return status === 'получена' || status === 'получено' || status === '2' || status === category.toLowerCase();
    });

    grid.replaceChildren(...obtained.map((category) => {
      const item = document.createElement('span');
      item.textContent = category;
      return item;
    }));
    grid.parentElement.classList.toggle('hidden', obtained.length === 0);
    grid.style.gridTemplateColumns = obtained.length
      ? `repeat(${obtained.length}, 48px)`
      : 'none';
  }

  function closeDocument() {
    root.classList.add('hidden');
    passport.classList.add('hidden');
    license.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit('urban:document:close');
    }
  }

  // Полная сигнатура события Pawn urban:document:show.
  function showFromPawn(type, surname, name, patronymic,
                        birthplace, issuer, nickname,
                        catA, catB, catC, catD,
                        birthdate, sex, passportIssue, passportCode,
                        licenseIssue, licenseExpiry,
                        aIssue, aExpiry, bIssue, bExpiry,
                        cIssue, cExpiry, dIssue, dExpiry,
                        licenseNumber, skinId) {
    const normalizedType = String(type == null ? '' : type).toLowerCase();
    const showLicense = ['license', 'vu', 'driver'].includes(normalizedType);

    text('surname', surname || '');
    text('name', name || '');
    text('patronymic', patronymic || '');
    text('birthplace', birthplace || '');
    text('passportIssuer', issuer || '');
    text('licenseIssuer', issuer || '');
    text('passportNumber', passportCode || nickname || '');
    text('licenseNumber', licenseNumber || nickname || '');
    text('birthdate', birthdate || '');
    text('sex', sex || '');
    text('passportIssue', passportIssue || '');
    text('licenseIssue', licenseIssue || '');
    text('licenseExpiry', licenseExpiry || '');

    setPhoto(skinId ? `skins/${String(skinId).trim()}.png` : '');
    setCategories([catA, catB, catC, catD]);

    passport.classList.toggle('hidden', showLicense);
    license.classList.toggle('hidden', !showLicense);
    root.classList.remove('hidden');
  }

  closeButton.addEventListener('click', closeDocument);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !root.classList.contains('hidden')) closeDocument();
  });

  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:document:show', showFromPawn);
  }

  // Режим предпросмотра в обычном браузере через postMessage.
  window.addEventListener('message', (event) => {
    const message = event.data || {};
    if (message.type === 'urban:document:show') {
      const args = Array.isArray(message.args) ? message.args : [];
      showFromPawn(...args);
    }
  });

  window.URBANDocuments = { showFromPawn, close: closeDocument };
})();
