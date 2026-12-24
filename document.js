(() => {
  const $ = id => document.getElementById(id);
  document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === btn));
    document.querySelectorAll(".panel").forEach(x => x.classList.toggle("active", x.id === btn.dataset.target));
  }));
  $("close").addEventListener("click", () => {
    if (window.cef && typeof window.cef.emit === "function") window.cef.emit("urban:documents:close");
    else document.body.classList.add("closed");
  });
  function update(data) {
    if (!data || typeof data !== "object") return;
    const map = {
      surname:"surname", firstname:"firstname", patronymic:"patronymic", sex:"sex",
      birth:"birth", birthplace:"birthplace", passportNumber:"passportNumber",
      passportDate:"passportDate", signature:"signature", licenseNumber:"licenseNumber",
      licenseExpiry:"lExpiry", licenseIssue:"lIssue"
    };
    Object.entries(map).forEach(([key,id]) => { if (data[key] != null && $(id)) $(id).textContent = String(data[key]); });
    if (data.surname) $("lSurname").textContent = String(data.surname);
    if (data.firstname || data.patronymic) $("lName").textContent = [data.firstname,data.patronymic].filter(Boolean).join(" ");
    if (data.birth) $("lBirth").textContent = String(data.birth);
    if (Array.isArray(data.categories)) {
      $("categoryList").replaceChildren(...["A","B","C","D"].map(cat => {
        const item = data.categories.find(x => x.category === cat);
        const div = document.createElement("div"); div.className = "cat";
        const b = document.createElement("b"); b.textContent = cat;
        const span = document.createElement("span"); span.textContent = item && item.expires ? item.expires : "—";
        div.append(b,span); return div;
      }));
    }
  }
  window.addEventListener("message", e => {
    if (e.data && e.data.event === "urban:documents:update") update(e.data.data);
  });
  if (window.cef && typeof window.cef.on === "function") {
    window.cef.on("urban:documents:update", update);
    window.cef.on("urban:documents:show", () => document.body.classList.remove("closed"));
  }
})();