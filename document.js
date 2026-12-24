(() => {
  const root = document.getElementById('documents');
  const pages = [...document.querySelectorAll('.page')];
  const tabs = [...document.querySelectorAll('.tab')];

  function setPage(name) {
    pages.forEach(page => page.classList.toggle('hidden', page.id !== name));
    tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.page === name));
  }

  function put(field, value) {
    document.querySelectorAll(`[data-field="${field}"]`).forEach(el => {
      el.textContent = value == null ? '' : String(value);
    });
  }

  function update(data = {}) {
    ['surname','name','patronymic','sex','birthdate','birthplace',
     'passportNumber','passportIssue','passportIssuer','licenseIssue',
     'licenseExpiry'].forEach(key => {
       if (Object.prototype.hasOwnProperty.call(data, key)) put(key, data[key]);
     });

    if (data.photo) {
      for (const id of ['passPhoto', 'licensePhoto']) {
        const el = document.getElementById(id);
        el.style.backgroundImage = `url("${data.photo}")`;
        el.style.backgroundSize = 'cover';
        el.textContent = '';
      }
    }

    if (Array.isArray(data.categories)) {
      const grid = document.getElementById('categoryGrid');
      const allowed = ['A','B','C','D','BE','CE','DE'];
      grid.replaceChildren(...allowed.map(cat => {
        const el = document.createElement('span');
        el.textContent = cat;
        if (!data.categories.includes(cat)) el.classList.add('inactive');
        return el;
      }));
    }
  }

  // Matches the existing Pawn call:
  // urban:document:show, type, surname, name, patronymic,
  // birthplace, issuer, player nickname, category A, B, C, D.
  function showFromPawn(type, surname, name, patronymic,
                        birthplace, issuer, nickname, catA, catB, catC, catD) {
    const license = String(type || '').toLowerCase() === 'license';
    const data = {
      surname: surname || '',
      name: name || '',
      patronymic: patronymic || '',
      birthplace: birthplace || '',
      passportIssuer: issuer || '',
      passportNumber: nickname || 'UR 000000',
      categories: [catA, catB, catC, catD]
        .map((v, i) => String(v || '').trim() ? ['A','B','C','D'][i] : '')
        .filter(Boolean)
    };
    update(data);
    setPage(license ? 'license' : 'passport');
    root.classList.remove('hidden');
  }

  function close() {
    root.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit('urban:document:close');
    }
  }

  tabs.forEach(tab => tab.addEventListener('click', () => setPage(tab.dataset.page)));
  document.getElementById('close').addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });

  // Browser preview / testing support.
  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type === 'urban:document:show') {
      const a = message.args || [];
      showFromPawn(...a);
    }
    if (message.type === 'urban:documents:update') update(message.data || {});
  });

  // Exact event name used by greentechv3_urban_documents_cef.pwn.
  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:document:show', showFromPawn);
  }

  window.URBANDocuments = { showFromPawn, update, close };
})();
