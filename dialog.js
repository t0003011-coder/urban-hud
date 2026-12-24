// URBAN RP CEF dialog bridge
// Listens to the Pawn event: urban:dialog:show
// Sends responses through: urban:dialog:response

(() => {
  "use strict";

  const find = (...selectors) => {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    return null;
  };

  const root = find("#dialog", ".dialog-overlay", ".dialog", "[data-dialog]");
  const titleEl = find("#dialog-title", "#caption", ".dialog-title", ".caption", ".title");
  const textEl = find("#dialog-text", "#dialogtext", "#message", ".dialog-text", ".message", ".content");
  const inputEl = find("#dialog-input", "#input", "#inputtext", "input.dialog-input", "input");
  const listEl = find("#dialog-list", "#list", "#items", ".dialog-list", "ul");
  const leftBtn = find("#dialog-button1", "#button1", "#left-button", ".button1", ".left-button");
  const rightBtn = find("#dialog-button2", "#button2", "#right-button", ".button2", ".right-button");

  let currentId = 0;
  let currentStyle = 0;
  let selectedItem = -1;

  function showRoot(show) {
    if (root) {
      root.style.display = show ? "flex" : "none";
      root.classList.toggle("active", show);
      root.setAttribute("aria-hidden", show ? "false" : "true");
    }
  }

  function clearList() {
    if (!listEl) return;
    listEl.replaceChildren();
    listEl.style.display = "none";
  }

  function sendResponse(button) {
    const input = inputEl ? inputEl.value : "";
    const payload = `${currentId}|${button}|${selectedItem}|${input}`;
    if (window.cef && typeof window.cef.emit === "function") {
      window.cef.emit("urban:dialog:response", payload);
    }
    showRoot(false);
  }

  function bindButton(button, value) {
    if (!button) return;
    button.onclick = () => sendResponse(value);
  }

  function renderList(rawText) {
    if (!listEl) return;
    const rows = String(rawText || "").split("\n").filter(Boolean);
    if (!rows.length) return;
    listEl.replaceChildren();
    listEl.style.display = "block";
    rows.forEach((row, index) => {
      const item = document.createElement("div");
      item.className = "urban-dialog-item";
      item.textContent = row.replace(/\t/g, " ");
      item.tabIndex = 0;
      item.onclick = () => {
        selectedItem = index;
        listEl.querySelectorAll(".urban-dialog-item").forEach((node, i) => {
          node.classList.toggle("selected", i === index);
        });
      };
      listEl.appendChild(item);
    });
  }

  function onShow(id, style, caption, dialogtext, button1, button2) {
    currentId = Number(id) || 0;
    currentStyle = Number(style) || 0;
    selectedItem = -1;

    if (titleEl) titleEl.textContent = String(caption ?? "");
    if (textEl) textEl.textContent = String(dialogtext ?? "");

    if (inputEl) {
      inputEl.value = "";
      inputEl.style.display = (currentStyle === 1 || currentStyle === 3 || currentStyle === 4 || currentStyle === 5) ? "block" : "none";
    }

    clearList();
    if (currentStyle === 2 || currentStyle === 4 || currentStyle === 5) {
      renderList(dialogtext);
    }

    if (leftBtn) leftBtn.textContent = String(button1 ?? "Выбрать");
    if (rightBtn) rightBtn.textContent = String(button2 ?? "Закрыть");
    bindButton(leftBtn, 1);
    bindButton(rightBtn, 0);

    showRoot(true);
  }

  if (window.cef && typeof window.cef.on === "function") {
    window.cef.on("urban:dialog:show", onShow);
  } else {
    window.addEventListener("load", () => {
      if (window.cef && typeof window.cef.on === "function") {
        window.cef.on("urban:dialog:show", onShow);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      sendResponse(0);
    } else if (event.key === "Enter" && root && root.style.display !== "none") {
      sendResponse(1);
    }
  });
})();
