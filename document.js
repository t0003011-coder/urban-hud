
(() => {
  const $ = s => document.querySelectorAll(s);
  const ui = document.getElementById('ui');
  const license = document.getElementById('license');

  const demo = {
    surname:'Игроков', name:'Иван', patronymic:'Тестович', sex:'МУЖ.',
    birth:'01.01.1995', birthPlace:'г. Арзамас', number:'1',
    issuedBy:'УМВД России по Нижегородской области', issueDate:'28.04.2009', code:'000-000',
    licBy:'ГАИ по Нижегородской области', licNumber:'00 00 000000',
    licIssue:'28.04.2009', licExpire:'28.04.2019',
    categories:['A','B','C','D'], skinId:1
  };

  const categories = ['A','B','C','D'];

  const wheels = (...x) => x.map(c => `<circle cx="${c}" cy="24" r="5"/>`).join('');

  const icons = {
    A:'<path d="M11 23l9-10h9l4 3 3-4-2-6h-6V3h9l4 11 2 10h-6l-2-6-7 7H17z"/>'+wheels(11,42),
    B:'<path d="M3 24v-8l9-3 8-8h15l9 8 5 2v9z"/>'+wheels(14,39),
    C:'<path d="M2 24V4h30v20zM34 10h10l6 7v7H34z"/>'+wheels(12,41),
    D:'<path d="M3 24V7q0-3 3-3h40q3 0 3 3v17z"/>'+wheels(13,39)
  };

  function showDocument(id) {
    $('.doc').forEach(d => d.classList.toggle('on', d.id === id));
  }

  function getSkinPhotoUrl(skinId) {
    const id = Number(skinId);

    if (!Number.isInteger(id) || id < 1 || id > 300) return '';

    let folder;

    if (id <= 100) folder = 'skins';
    else if (id <= 200) folder = 'skins2';
    else folder = 'skins3';

    return `https://raw.githubusercontent.com/t0003011-coder/urban-hud/main/${folder}/${id}.png`;
  }

  function applySkinPhoto(photo, skinId) {
    const photoUrl = getSkinPhotoUrl(skinId);

    photo.style.backgroundImage = '';
    photo.textContent = 'ФОТО';

    if (!photoUrl) return;

    const image = new Image();

    image.onload = () => {
      photo.style.backgroundImage = `url("${photoUrl}")`;
      photo.style.backgroundSize = 'cover';
      photo.style.backgroundPosition = 'center';
      photo.textContent = '';
    };

    image.onerror = () => {
      photo.style.backgroundImage = '';
      photo.textContent = 'ФОТО';
      console.error('Не удалось загрузить фотографию скина:', photoUrl);
    };

    image.src = photoUrl;
  }

  function setFields(data) {
    const d = {...demo, ...(data || {})};

    // Номер аккаунта: 1 -> 001, 22 -> 022, 50 -> 050.
    const rawAccountNumber = String(d.number ?? '').trim();
    d.accountNumber = /^\d+$/.test(rawAccountNumber)
      ? rawAccountNumber.padStart(3, '0')
      : '';

    const sexValue = String(d.sex || '').trim().toLowerCase();

    if (['2','м','муж','муж.','male'].includes(sexValue)) d.sex = 'Муж';
    else if (['1','ж','жен','жен.','female'].includes(sexValue)) d.sex = 'Жен';

    d.owner = [d.surname,d.name,d.patronymic].filter(Boolean).join(' ');
    d.fullName = [d.name,d.patronymic].filter(Boolean).join(' ');
    d.birthFull = [d.birth,d.birthPlace].filter(Boolean).join(', ');

    $('[data-f]').forEach(el => {
      const value = d[el.dataset.f];
      el.textContent = value == null ? '' : String(value);
    });

    $('.photo').forEach(photo => {
      applySkinPhoto(photo, d.skinId);
    });

    const have = Array.isArray(d.categories) ? d.categories : [];
    const cats = document.querySelector('.cats');

    cats.innerHTML = categories
      .filter(c => have.includes(c))
      .map(c => `<span class="yes">${c}</span>`).join('');

    document.querySelector('#back tbody').innerHTML = categories
      .map(c => {
        const owned = have.includes(c);
        const start = owned ? d['cat' + c + 'Issue'] || '' : '';
        const end = owned ? d['cat' + c + 'Expire'] || '' : '';

        return `<tr>
          <td>${c}</td>
          <td><svg viewBox="0 0 52 30">${icons[c]}</svg></td>
          <td>${start}</td>
          <td>${end}</td>
        </tr>`;
      }).join('');
  }

  // Аргументы Pawn: type, surname, name, patronymic, birthplace, issuer,
  // account number, A, B, C, D, birth, sex, passport issue date,
  // passport code, VU issue, VU expiry, category dates A-D, VU number, skin ID.
  function showFromPawn(...args) {
    const d = {...demo};
    const type = String(args[0] || '').toLowerCase();

    d.surname = args[1] || '';
    d.name = args[2] || '';
    d.patronymic = args[3] || '';
    d.birthPlace = args[4] || demo.birthPlace;
    d.issuedBy = args[5] || demo.issuedBy;

    // В args[6] должен приходить числовой ID аккаунта.
    d.number = args[6] ?? '';

    d.categories = args.slice(7,11)
      .map((value,index) => /получена/i.test(String(value || '')) ? categories[index] : '')
      .filter(Boolean);

    d.birth = args[11] || '';
    d.sex = args[12] || '';
    d.issueDate = args[13] || '';
    d.code = args[14] || '';
    d.licIssue = args[15] || '';
    d.licExpire = args[16] || '';

    for (let i = 0; i < 4; i++) {
      d['cat' + categories[i] + 'Issue'] = args[17 + i * 2] || '';
      d['cat' + categories[i] + 'Expire'] = args[18 + i * 2] || '';
    }

    d.licNumber = args[25] || '';
    d.skinId = Number(args[26]) || 0;

    setFields(d);

    license.classList.remove('flip');
    ui.style.display = 'flex';

    showDocument(/^(vu|lic|prav|driv|вод)/i.test(type) ? 'license' : 'passport');

    fit();
  }

  function openDocs(data, tab = 'passport') {
    const parsed = typeof data === 'string' && data ? JSON.parse(data) : data;

    setFields(parsed || demo);
    license.classList.remove('flip');
    ui.style.display = 'flex';

    showDocument(tab);
    fit();
  }

  function closeDocs() {
    ui.style.display = 'none';

    if (window.cef && typeof cef.emit === 'function') {
      cef.emit('urban:document:close');
    }
  }

  function fit() {
    ui.style.zoom = Math.min(1, innerHeight / 720, innerWidth / 600);
  }

  document.getElementById('close').addEventListener('click', closeDocs);

  addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDocs();

    if (
      ['e','E','у','У'].includes(event.key) &&
      ui.style.display !== 'none' &&
      license.classList.contains('on')
    ) {
      event.preventDefault();
      license.classList.toggle('flip');
    }
  });

  addEventListener('resize', fit);

  if (window.cef && typeof cef.on === 'function') {
    cef.on('urban:document:show', showFromPawn);

    cef.on('docs:open', (...args) => {
      const json = args.find(value =>
        typeof value === 'string' && value.trim().startsWith('{')
      );

      let data = {};

      try {
        if (json) data = JSON.parse(json);
      } catch (error) {
        console.log(error);
      }

      const type = args.filter(value => value !== json).join(' ').toLowerCase();

      openDocs(data, /vu|lic|prav|driv|вод/.test(type) ? 'license' : 'passport');
    });
  } else {
    openDocs(demo);
  }

  window.openDocs = openDocs;

  window.URBANDocuments = {
    openDocs,
    showFromPawn,
    closeDocs
  };
})();
