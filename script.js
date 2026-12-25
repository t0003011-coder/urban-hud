(function () {
  const byId = (id) => document.getElementById(id);
  const clamp = (value) => Math.max(0, Math.min(100, Number(value) || 0));

  function updateHud(data) {
    if (!data) return;
    // Accept either one object or positional values from cef_emit_event.
    if (Array.isArray(data)) {
      data = { name: data[0], id: data[1], money: data[2], health: data[3], armor: data[4] };
    }
    if (data.name !== undefined) byId('playerName').textContent = String(data.name);
    if (data.id !== undefined) byId('playerId').textContent = String(data.id);
    if (data.money !== undefined) byId('money').textContent = Math.trunc(Number(data.money) || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
    if (data.health !== undefined) byId('healthBar').style.width = clamp(data.health) + '%';
    if (data.armor !== undefined) byId('armorBar').style.width = clamp(data.armor) + '%';
  }

  function updateClock() {
    const now = new Date();
    byId('time').textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map((v) => String(v).padStart(2, '0')).join(':');
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Standard SA-MP CEF browser event API.
  if (window.cef && typeof window.cef.on === 'function') {
    window.cef.on('hud:update', function (name, id, money, health, armor) {
      if (arguments.length === 1 && name && typeof name === 'object') updateHud(name);
      else updateHud([name, id, money, health, armor]);
    });
    window.cef.on('hud:show', function () {
      document.querySelector('.hud').style.display = 'block';
    });
    window.cef.on('hud:hide', function () {
      document.querySelector('.hud').style.display = 'none';
    });
  }

  // Handy for testing in a normal browser; harmless in CEF.
  window.urbanHudUpdate = updateHud;
})();

проверь а то окно выбора спавна не появляется
