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

  const tiles = [...document.querySelectorAll("[data-media]")];
  const filters = document.querySelector(".expedition-filters");
  const filterButtons = [...filters.querySelectorAll("[data-media-filter]")];

  filters.hidden = false;
  filterButtons.forEach(button => button.addEventListener("click", () => {
    const selected = button.dataset.mediaFilter;
    filterButtons.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    tiles.forEach(tile => {
      tile.hidden = selected !== "all" && tile.dataset.media !== selected;
    });
  }));

  const viewer = document.querySelector(".expedition-viewer");
  if (typeof viewer.showModal !== "function") return;

  const image = viewer.querySelector("img");
  const video = viewer.querySelector("video");
  const counter = viewer.querySelector("[aria-live]");
  const steps = [...viewer.querySelectorAll("[data-photo-step]")];
  let visibleTiles = [];
  let current = 0;

  function clearVideo() {
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  }

  function show(index) {
    current = (index + visibleTiles.length) % visibleTiles.length;
    const tile = visibleTiles[current];
    clearVideo();
    video.hidden = tile.dataset.media !== "video";
    image.hidden = !video.hidden;

    if (video.hidden) {
      image.src = tile.href;
      image.alt = tile.querySelector("img").alt;
    } else {
      video.src = tile.href;
    }

    counter.textContent = `${current + 1} / ${visibleTiles.length}`;
    steps.forEach(button => { button.disabled = visibleTiles.length < 2; });
  }

  tiles.forEach(tile => {
    tile.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      visibleTiles = tiles.filter(item => !item.hidden);
      show(visibleTiles.indexOf(tile));
      viewer.showModal();
    });
  });

  steps.forEach(button => {
    button.addEventListener("click", () => show(current + Number(button.dataset.photoStep)));
  });

  viewer.addEventListener("close", clearVideo);
  viewer.addEventListener("keydown", event => {
    if (event.target === video || visibleTiles.length < 2) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
})();
