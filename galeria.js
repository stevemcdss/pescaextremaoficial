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

  const viewer = document.querySelector(".expedition-viewer");
  if (typeof viewer.showModal !== "function") return;
  const photos = [...document.querySelectorAll("[data-expedition-photo]")];
  const image = viewer.querySelector("img");
  const counter = viewer.querySelector("[aria-live]");
  let current = 0;

  function show(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].href;
    image.alt = photos[current].querySelector("img").alt;
    counter.textContent = `${current + 1} / ${photos.length}`;
  }

  photos.forEach((photo, index) => {
    photo.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });
  viewer.querySelectorAll("[data-photo-step]").forEach(button => {
    button.addEventListener("click", () => show(current + Number(button.dataset.photoStep)));
  });
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
})();
