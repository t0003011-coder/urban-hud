(() => {
  'use strict';
  const root = document.getElementById('documents');
  const passport = document.getElementById('passport');
  const license = document.getElementById('license');
  const closeButton = document.getElementById('close');
  const categories = ['A', 'B', 'C', 'D'];

  function text(field, value) {
    document.querySelectorAll('[data-field="' + field + '"]').forEach(node => {
      node.textContent = value == null ? '' : String(value);
    });
  }
  function setPhoto(skinId) {
    const id = Number.parseInt(String(skinId || ''), 10);
    const url = Number.isInteger(id) && id >= 0 && id <= 299 ? `skins/${id}.png` : '';
    ['passPhoto', 'licensePhoto'].forEach(photoId => {
      const node = document.getElementById(photoId);
      if (!node) return;
      node.style.backgroundImage = url ? `url("${url}")` : '';
      node.style.backgroundSize = 'cover';
      node.style.backgroundPosition = 'center';
      node.textContent = url ? '' : 'ФОТО';
    });
  }
  function setCategories(values) {
    const grid = document.getElementById('categoryGrid');
    const obtained = Array.isArray(values) ? values : [];
    // В ячейках остаются только категории со статусом «Получена».
    grid.replaceChildren(...categories.filter(cat => obtained.includes(cat)).map(cat => {
      const cell = document.createElement('span');
      cell.textContent = cat;
      return cell;
    }));
    grid.style.display = obtained.length ? 'grid' : 'none';
    const title = document.querySelector('.categories-title');
    if (title) title.style.display = obtained.length ? '' : 'none';
  }
  function closeDocument() {
    root.classList.add('hidden');
    passport.classList.add('hidden');
    license.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function') window.cef.emit('urban:document:close');
  }

  // Точный порядок аргументов из cef_emit_event в Pawn:
  // 0 type, 1-3 ФИО, 4 место рождения, 5 кем выдан, 6 аккаунт/ник,
  // 7-10 статусы A-D, 11 дата рождения, 12 пол, 13 дата паспорта,
  // 14 код подразделения, 15-16 даты ВУ, 17-24 даты категорий,
  // 25 номер ВУ, 26 ID скина.
  function showFromPawn(...args) {
    const type = String(args[0] || '').toLowerCase();
    const showLicense = ['license', 'vu', 'driver'].includes(type);
    text('surname', args[1] || '');
    text('name', args[2] || '');
    text('patronymic', args[3] || '');
    text('birthplace', args[4] || '');
    text('passportIssuer', args[5] || '');
    text('passportNumber', args[14] || '');
    text('sex', args[12] || '');
    text('birthdate', args[11] || '');
    text('passportIssue', args[13] || '');
    text('licenseIssuer', args[5] || '');
    text('licenseNumber', args[25] || '');
    text('licenseIssue', args[15] || '');
    text('licenseExpiry', args[16] || '');

    const obtained = args.slice(7, 11).map((status, index) =>
      /получена/i.test(String(status || '')) ? categories[index] : ''
    ).filter(Boolean);
    setCategories(obtained);
    setPhoto(args[26]);

    passport.classList.toggle('hidden', showLicense);
    license.classList.toggle('hidden', !showLicense);
    root.classList.remove('hidden');
  }
  closeButton.addEventListener('click', closeDocument);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !root.classList.contains('hidden')) closeDocument();
  });
  if (window.cef && typeof window.cef.on === 'function') window.cef.on('urban:document:show', showFromPawn);
  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type === 'urban:document:show' && Array.isArray(message.args)) showFromPawn(...message.args);
  });
  window.URBANDocuments = { showFromPawn, close: closeDocument };
})();
