(() => {
  const header = document.getElementById("site-header");
  const menu = document.getElementById("menu-toggle");
  const picker = document.getElementById("language-picker");
  const summary = picker.querySelector("summary");
  const text = window.PescaI18n?.text || (source => source);
  const language = window.PescaI18n?.language || "pt-BR";

  function setMenu(open) {
    header.classList.toggle("nav-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", text(open ? "Fechar menu" : "Abrir menu"));
  }



  menu.addEventListener("click", () => {
    picker.open = false;
    setMenu(menu.getAttribute("aria-expanded") !== "true");
  });
  picker.querySelectorAll("[data-language]").forEach(link => {
    if (link.dataset.language === language) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  picker.addEventListener("toggle", () => {
    if (picker.open) setMenu(false);
  });
  document.addEventListener("click", event => {
    if (!picker.contains(event.target)) picker.open = false;
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (picker.open) {
      picker.open = false;
      summary.focus();
    } else if (menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });

})();
