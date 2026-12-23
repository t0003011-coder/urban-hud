(function () {
    var overlay = document.getElementById('overlay');
    var accept = document.getElementById('accept');
    var close = document.getElementById('close');
    var message = document.getElementById('message');
    var task = document.getElementById('task');
    var currentType = 1;

    function emitAction(action) {
        if (window.cef && typeof window.cef.emit === 'function') {
            window.cef.emit('urban:dialog:action', String(action));
        }
    }
    function show(type) {
        currentType = Number(type) || 1;
        if (currentType === 2) {
            message.textContent = 'Отлично, паспорт готов! Держи награду за первое задание.';
            task.innerHTML = 'НАГРАДА <span>5 000 рублей и 2 EXP. Забираешь?</span>';
            accept.textContent = 'ЗАБРАТЬ';
            close.textContent = 'ПОЗЖЕ';
        } else {
            message.textContent = 'Здорово! Сначала тебе нужно оформить паспорт.';
            task.innerHTML = 'ЗАДАНИЕ <span>Доберись до МФЦ и заполни документы.</span>';
            accept.textContent = 'ВЗЯТЬСЯ';
            close.textContent = 'ПОЗЖЕ';
        }
        overlay.className = 'overlay visible';
    }
    function hide() { overlay.className = 'overlay'; }
    accept.addEventListener('click', function () { hide(); emitAction(1); });
    close.addEventListener('click', function () { hide(); emitAction(0); });
    document.addEventListener('keydown', function (e) {
        if (e.keyCode === 27 && overlay.className.indexOf('visible') !== -1) {
            hide(); emitAction(0);
        }
    });
    if (window.cef && typeof window.cef.on === 'function') {
        window.cef.on('urban:dialog:show', show);
        window.cef.on('urban:dialog:hide', hide);
    }
}());
