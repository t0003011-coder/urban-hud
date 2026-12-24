(() => {
  const root = document.getElementById('documents');
  const pages = [...document.querySelectorAll('.page')];
  const front = document.getElementById('licenseFront');
  const back = document.getElementById('licenseBack');
  const flip = document.getElementById('licenseFlip');

  function setPage(name) {
    pages.forEach(page => page.classList.toggle('hidden', page.id !== name));
    if (name === 'license') showLicenseFace(false);
  }
  function showLicenseFace(isBack) {
    if (!front || !back) return;
    front.classList.toggle('hidden', isBack);
    back.classList.toggle('hidden', !isBack);
    if (flip) flip.textContent = isBack ? 'Лицевая сторона ВУ' : 'Оборот ВУ';
  }
  function put(field, value) {
    document.querySelectorAll(`[data-field="${field}"]`).forEach(el => {
      el.textContent = value == null || value === '' ? '—' : String(value);
    });
  }
  function update(data = {}) {
    const fields = ['surname','name','patronymic','sex','birthdate','birthplace',
      'passportNumber','passportIssue','passportCode','passportIssuer','licenseIssue',
      'licenseExpiry','catAIssue','catAExpire','catBIssue','catBExpire',
      'catCIssue','catCExpire','catDIssue','catDExpire'];
    fields.forEach(key => {
      if (Object.prototype.hasOwnProperty.call(data, key)) put(key, data[key]);
    });
    if (data.photo) {
      for (const id of ['passPhoto', 'licensePhoto']) {
        const el = document.getElementById(id);
        el.style.backgroundImage = `url("${data.photo}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center top';
        el.textContent = '';
      }
    }
    if (Array.isArray(data.categories)) {
      const grid = document.getElementById('categoryGrid');
      const allowed = ['A','B','C','D'];
      grid.replaceChildren(...allowed.map(cat => {
        const el = document.createElement('span');
        el.textContent = cat;
        if (!data.categories.includes(cat)) el.classList.add('inactive');
        return el;
      }));
    }
  }

  // Pawn sends: type + 26 string arguments (including the current skin ID).
  function showFromPawn(type, surname, name, patronymic, birthplace, issuer,
    passportNumber, catA, catB, catC, catD, birthdate, sex, passportIssue,
    passportCode, licenseIssue, licenseExpiry, catAIssue, catAExpire,
    catBIssue, catBExpire, catCIssue, catCExpire, catDIssue, catDExpire,
    licenseNumber, skinId) {
    const license = String(type || '').toLowerCase() === 'license';
    const data = {
      surname, name, patronymic, birthplace, passportIssuer: issuer,
      passportNumber, passportCode, birthdate, sex, passportIssue,
      licenseIssue, licenseExpiry,
      catAIssue, catAExpire, catBIssue, catBExpire,
      catCIssue, catCExpire, catDIssue, catDExpire,
      categories: [catA,catB,catC,catD]
        .map((v,i) => String(v || '').toLowerCase().includes('получ') ? ['A','B','C','D'][i] : '')
        .filter(Boolean)
    };
    // Skin PNG pack will be added separately; do not request a missing file yet.
    update(data);
    setPage(license ? 'license' : 'passport');
    root.classList.remove('hidden');
  }
  function close() {
    root.classList.add('hidden');
    if (window.cef && typeof window.cef.emit === 'function')
      window.cef.emit('urban:document:close');
  }
  document.getElementById('close').addEventListener('click', close);
  if (flip) flip.addEventListener('click', () => showLicenseFace(back.classList.contains('hidden')));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type === 'urban:document:show') showFromPawn(...(message.args || []));
    if (message.type === 'urban:documents:update') update(message.data || {});
  });
  if (window.cef && typeof window.cef.on === 'function')
    window.cef.on('urban:document:show', showFromPawn);
  window.URBANDocuments = { showFromPawn, update, close };
})();
