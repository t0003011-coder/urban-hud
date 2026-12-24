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
    const allowed = ['A', 'B', 'C', 'D', 'BE', 'CE', 'DE'];
    const active = Array.isArray(values) ? values.map(v => String(v).toUpperCase()) : [];
    grid.replaceChildren(...allowed.map((category) => {
      const item = document.createElement('span');
      item.textContent = category;
      if (!active.includes(category)) item.classList.add('inactive');
      return item;
    }));
  }

  function closeDocument() {
    root.classList.add('hidden');
    passport.classList.add('hidden');
    license.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit('urban:document:close');
    }
  }

  // Сигнатура совместима с текущим событием Pawn:
  // urban:document:show(type, surname, name, patronymic,
  // birthplace, issuer, nickname, catA, catB, catC, catD)
  function showFromPawn(type, surname, name, patronymic,
                        birthplace, issuer, nickname, catA, catB, catC, catD) {
    const normalizedType = String(type == null ? '' : type).toLowerCase();
    const showLicense = ['license', 'vu', 'вУ'.toLowerCase(), 'driver'].includes(normalizedType);

    const categories = [catA, catB, catC, catD]
      .map((value, index) => String(value == null ? '' : value).trim() ? ['A', 'B', 'C', 'D'][index] : '')
      .filter(Boolean);

    text('surname', surname || '');
    text('name', name || '');
    text('patronymic', patronymic || '');
    text('birthplace', birthplace || '');
    text('passportIssuer', issuer || '');
    text('licenseIssuer', issuer || '');
    text('passportNumber', nickname || 'UR 000000');
    text('licenseNumber', nickname || 'UR 000000');
    text('fullName', [name, patronymic].filter(Boolean).join(' '));
    text('birthFull', birthplace || '');
    setCategories(categories);

    // Не показываем вкладки: каждый вызов открывает только переданный документ.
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
