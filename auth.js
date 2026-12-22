(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('auth-form');
  const password = $('password');
  const repeat = $('repeat-password');
  password.maxLength = 29;
  repeat.maxLength = 29;
  let mode = 'login';
  let playerName = '';
  let waiting = false;

  function emit(name, ...args) {
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit(name, ...args);
      return true;
    }
    // Browser preview only. In-game requests are sent through CEF.
    console.info('[URBAN CEF preview]', name, ...args.map(() => '[hidden]'));
    return false;
  }

  function message(text, success = false) {
    $('message').textContent = text || '';
    $('message').classList.toggle('success', !!success);
  }

  function setMode(nextMode, name) {
    mode = nextMode === 'register' ? 'register' : 'login';
    if (typeof name === 'string' && name.length) playerName = name;
    $('nickname').textContent = playerName || 'Ожидание данных сервера...';
    const registering = mode === 'register';
    $('eyebrow').textContent = registering ? 'СОЗДАНИЕ АККАУНТА' : 'ДОБРО ПОЖАЛОВАТЬ';
    $('heading').textContent = registering ? 'Регистрация' : 'Вход в аккаунт';
    $('subtitle').textContent = registering ? 'Придумайте пароль для своего аккаунта.' : 'Введите пароль, чтобы продолжить игру.';
    $('repeat-wrap').classList.toggle('hidden', !registering);
    repeat.required = registering;
    $('submit-text').textContent = registering ? 'Создать аккаунт' : 'Войти';
    $('password-caption').textContent = registering ? 'ПРИДУМАЙТЕ ПАРОЛЬ' : 'ПАРОЛЬ';
    password.value = '';
    repeat.value = '';
    message('');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (waiting) return;
    const pass = password.value;
    if (!/^[A-Za-z0-9]{1,29}$/.test(pass)) {
      message('Введите от 1 до 29 латинских букв или цифр.');
      return;
    }
    if (mode === 'register') {
      if (pass !== repeat.value) {
        message('Пароли не совпадают.');
        repeat.focus();
        return;
      }
      waiting = true;
      $('submit').disabled = true;
      emit('urban:auth:register', pass, repeat.value);
    } else {
      waiting = true;
      $('submit').disabled = true;
      emit('urban:auth:login', pass);
    }
  });

  function result(ok, text) {
    waiting = false;
    $('submit').disabled = false;
    message(text || (ok ? 'Успешно.' : 'Не удалось выполнить вход.'), !!ok);
    if (!ok) password.focus();
  }

  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:auth:mode', (nextMode, name) => setMode(nextMode, name));
    window.cef.on('urban:auth:result', (ok, text) => result(Number(ok) === 1 || ok === true, text));
  }

  // Local preview: use ?mode=register&nick=Example to preview registration.
  const params = new URLSearchParams(location.search);
  setMode(params.get('mode') || 'login', params.get('nick') || 'Player_Name');
})();
