(() => {
  const text = window.PescaI18n?.text || (source => source);
  const tiles = [...document.querySelectorAll("[data-media]")];

  const viewer = document.querySelector(".expedition-viewer");
  if (typeof viewer.showModal !== "function") return;

  const image = viewer.querySelector("img");
  const video = viewer.querySelector("video");
  let current = 0;

  function clearVideo() {
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
  }

  function show(index) {
    current = (index + tiles.length) % tiles.length;
    const tile = tiles[current];
    clearVideo();
    video.hidden = tile.dataset.media !== "video";
    image.hidden = !video.hidden;

    if (video.hidden) {
      image.src = tile.href;
      image.alt = tile.querySelector("img").alt;
    } else {
      video.src = tile.href;
    }

  }

  tiles.forEach((tile, index) => {
    tile.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });

  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener("close", clearVideo);
  const compact = window.matchMedia("(max-width: 959px)");
  const close = document.createElement("button");
  close.className = "dialog-close mobile-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", text("Fechar"));
  close.addEventListener("click", () => viewer.close());
  viewer.append(close);
  let start;
  image.addEventListener("touchstart", event => {
    start = compact.matches && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener("touchcancel", () => { start = null; });
  image.addEventListener("touchend", event => {
    if (!start || !event.changedTouches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  viewer.addEventListener("keydown", event => {
    if (event.target === video || tiles.length < 2) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
})();
