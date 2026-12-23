(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('auth-form');
  const password = $('password');
  const repeat = $('repeat');
  let mode = 'login';
  let busy = false;

  function emit(name, value) {
    if (window.cef && typeof window.cef.emit === 'function') {
      window.cef.emit(name, value);
      return true;
    }
    return false;
  }

  function showMessage(text, success = false) {
    $('message').textContent = text || '';
    $('message').classList.toggle('success', success);
  }

  function setMode(nextMode, playerName) {
    mode = nextMode === 'register' ? 'register' : 'login';
    if (playerName) $('nickname').textContent = playerName;
    const registering = mode === 'register';
    $('eyebrow').textContent = registering ? 'СОЗДАНИЕ АККАУНТА' : 'АККАУНТ ИГРОКА';
    $('heading').textContent = registering ? 'Регистрация' : 'Добро пожаловать';
    $('subtitle').textContent = registering ? 'Придумайте пароль для своего аккаунта.' : 'Войдите, чтобы продолжить игру.';
    $('repeat-wrap').classList.toggle('hidden', !registering);
    repeat.required = registering;
    $('password-label').textContent = registering ? 'Придумайте пароль' : 'Пароль';
    $('submit').textContent = registering ? 'Зарегистрироваться' : 'Войти';
    password.value = '';
    repeat.value = '';
    busy = false;
    $('submit').disabled = false;
    showMessage('');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy) return;
    const pass = password.value;
    if (pass.length < 4 || pass.length > 20 || !/^[A-Za-z0-9]+$/.test(pass)) {
      showMessage('Пароль: от 4 до 20 латинских букв или цифр.');
      return;
    }
    if (mode === 'register' && pass !== repeat.value) {
      showMessage('Пароли не совпадают.');
      repeat.focus();
      return;
    }
    // Pawn callback receives one argument: the password. Repeat is checked here.
    const eventName = mode === 'register' ? 'urban:auth:register' : 'urban:auth:login';
    if (!emit(eventName, pass)) {
      showMessage('Нет соединения с сервером авторизации.');
      return;
    }
    busy = true;
    $('submit').disabled = true;
    showMessage('Проверяем данные...');
  });

  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('urban:auth:mode', (nextMode, playerName) => setMode(nextMode, playerName));
    window.cef.on('urban:auth:result', (ok, text) => {
      const success = Number(ok) === 1 || ok === true;
      showMessage(text || (success ? 'Готово.' : 'Не удалось выполнить действие.'), success);
      if (!success) {
        busy = false;
        $('submit').disabled = false;
        password.focus();
      }
    });
  }
})();
