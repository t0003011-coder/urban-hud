
(function () {
    const byId = (id) => document.getElementById(id);

    function setText(id, value) {
        const el = byId(id);
        if (el && value !== undefined && value !== null) {
            el.textContent = String(value);
        }
    }

    function setBar(id, value) {
        const el = byId(id);
        if (!el || value === undefined || value === null) return;

        const number = Number(value);
        if (!Number.isFinite(number)) return;

        el.style.width = Math.max(0, Math.min(100, number)) + '%';
    }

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

        if (typeof data !== 'object') return;

        setText('playerName', data.name);
        setText('playerId', data.id);

        if (data.money !== undefined && data.money !== null) {
            const money = Number(data.money);

            if (Number.isFinite(money)) {
                setText(
                    'money',
                    Math.trunc(money).toLocaleString('ru-RU')
                );
            }
        }

        setBar('healthBar', data.health);
        setBar('armorBar', data.armor);
    }

    function updateClock() {
        const el = byId('time');
        if (!el) return;

        const now = new Date();

        el.textContent = [
            now.getHours(),
            now.getMinutes(),
            now.getSeconds()
        ].map(v => String(v).padStart(2, '0')).join(':');
    }

    updateClock();
    setInterval(updateClock, 1000);

    if (window.cef && typeof window.cef.on === 'function') {

        window.cef.on('hud:update', function () {
            if (arguments.length === 1) {
                updateHud(arguments[0]);
            } else {
                updateHud(Array.from(arguments));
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

    console.log('[URBAN HUD] JavaScript initialized');
})();
