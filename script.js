```js
(function () {
  const byId = (id) => document.getElementById(id);
  const clamp = (value) => Math.max(0, Math.min(100, Number(value) || 0));

  function updateHud(data) {
    if (!data) return;

    if (Array.isArray(data)) {
      data = {
        name: data[0],
        id: data[1],
        money: data[2],
        health: data[3],
        armor: data[4]
      };
    }

    const name = byId('playerName');
    const playerId = byId('playerId');
    const money = byId('money');
    const health = byId('healthBar');
    const armor = byId('armorBar');

    if (name && data.name !== undefined)
      name.textContent = String(data.name);

    if (playerId && data.id !== undefined)
      playerId.textContent = String(data.id);

    if (money && data.money !== undefined) {
      money.textContent = Math.trunc(Number(data.money) || 0)
        .toLocaleString('ru-RU')
        .replace(/\u00a0/g, ' ');
    }

    if (health && data.health !== undefined)
      health.style.width = clamp(data.health) + '%';

    if (armor && data.armor !== undefined)
      armor.style.width = clamp(data.armor) + '%';
  }

  function updateClock() {
    const time = byId('time');
    if (!time) return;

    const now = new Date();

    time.textContent = [
      now.getHours(),
      now.getMinutes(),
      now.getSeconds()
    ].map(v => String(v).padStart(2, '0')).join(':');
  }

  function initHud() {
    updateClock();
    setInterval(updateClock, 1000);

    if (window.cef && typeof window.cef.on === 'function') {
      window.cef.on('hud:update', function (name, id, money, health, armor) {
        if (arguments.length === 1 && name && typeof name === 'object') {
          updateHud(name);
        } else {
          updateHud([name, id, money, health, armor]);
        }
      });

      window.cef.on('hud:show', function () {
        const hud = document.querySelector('.hud');
        if (hud) hud.style.display = 'block';
      });

      window.cef.on('hud:hide', function () {
        const hud = document.querySelector('.hud');
        if (hud) hud.style.display = 'none';
      });
    }

    window.urbanHudUpdate = updateHud;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHud);
  } else {
    initHud();
  }
})();
```
