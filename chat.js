(() => {
  const list = document.getElementById('messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const MAX_MESSAGES = 8;
  let lastMessage = null;
  let lastAt = 0;

  const icons = { system: '◆', error: '!', success: '✓', info: '•', chat: '' };

  function addMessage(text, type = 'chat') {
    const clean = String(text ?? '').trim();
    if (!clean) return;
    const now = Date.now();
    if (lastMessage && lastMessage.text === clean && lastMessage.type === type && now - lastAt < 5000) {
      lastMessage.count++;
      lastMessage.repeat.textContent = `×${lastMessage.count}`;
      lastAt = now;
      return;
    }

    const row = document.createElement('div');
    row.className = `message ${type}`;
    if (icons[type]) {
      const icon = document.createElement('span');
      icon.className = 'message-icon';
      icon.textContent = icons[type];
      row.appendChild(icon);
    }
    const body = document.createElement('span');
    body.className = 'message-text';
    body.textContent = clean;
    row.appendChild(body);
    const repeat = document.createElement('span');
    repeat.className = 'repeat';
    row.appendChild(repeat);
    list.appendChild(row);

    lastMessage = { text: clean, type, count: 1, repeat };
    lastAt = now;
    while (list.children.length > MAX_MESSAGES) list.removeChild(list.firstChild);
  }

  // Public interface for the CEF/Pawn bridge.
  window.UrbanChat = {
    add: addMessage,
    system: text => addMessage(text, 'system'),
    error: text => addMessage(text, 'error'),
    success: text => addMessage(text, 'success'),
    info: text => addMessage(text, 'info'),
    clear: () => { list.replaceChildren(); lastMessage = null; }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    // Replace this event with the project's CEF -> Pawn callback when integrating.
    window.dispatchEvent(new CustomEvent('urbanchat:send', { detail: { text: value } }));
    input.value = '';
  });

  // Optional bridge callback for environments that invoke a named JS function.
  window.urbanChatAddMessage = (text, type) => addMessage(text, type || 'chat');
})();
