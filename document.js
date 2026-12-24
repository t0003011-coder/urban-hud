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
      document.getElementById('passPhoto').style.backgroundImage = `url("${data.photo}")`;
      document.getElementById('licensePhoto').style.backgroundImage = `url("${data.photo}")`;
      document.getElementById('passPhoto').style.backgroundSize = 'cover';
      document.getElementById('licensePhoto').style.backgroundSize = 'cover';
      document.getElementById('passPhoto').textContent = '';
      document.getElementById('licensePhoto').textContent = '';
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

  function show(data = {}) {
    update(data);
    setPage(data.document === 'license' ? 'license' : 'passport');
    root.classList.remove('hidden');
  }

  function close() {
    root.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit('urban:documents:close');
    }
  }

  tabs.forEach(tab => tab.addEventListener('click', () => setPage(tab.dataset.page)));
  document.getElementById('close').addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });

  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type === 'urban:documents:show') show(message.data || {});
    if (message.type === 'urban:documents:update') update(message.data || {});
  });

  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:documents:show', show);
    window.cef.on('urban:documents:update', update);
  }

  window.URBANDocuments = { show, update, close };
})();
