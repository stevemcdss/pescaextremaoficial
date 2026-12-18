function setupAnchorScrolling(header, closeMenu) {
  const routes = {
    "inicio": "inicio/",
    "sobre": "experiencia/",
    "roteiros": "destinos/",
    "pacotes": "pacotes/",
    "depoimentos": "depoimentos/",
    "contato": "contato/",
    "galeria": "galeria/"
  };
  const base = new URL("./", location.href);
  const gallery = location.pathname.endsWith("/galeria.html");
  const original = new URL(location.href);
  const requested = original.searchParams.get("section") || original.hash.slice(1);
  original.searchParams.delete("section");

  function updateAddress(id) {
    if (!Object.hasOwn(routes, id) || location.protocol === "file:") return;
    const destination = new URL(routes[id] || "./", base);
    destination.search = original.search;
    history.replaceState(history.state, "", destination.href);
    document.querySelectorAll("[data-language]").forEach(link => {
      const translated = new URL(destination);
      translated.searchParams.set("lang", link.dataset.language);
      link.href = translated.href;
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function centerTarget(section, behavior) {
    const topEdge = header.getBoundingClientRect().bottom;
    const available = Math.max(1, window.innerHeight - topEdge);
    const bounds = section.getBoundingClientRect();
    if (window.matchMedia("(max-width: 959px)").matches) {
      const start = section.id === "contato" ? section.querySelector(".booking-card")
        : section.querySelector(".container");
      const y = (start || section).getBoundingClientRect().top;
      const top = section.id === "inicio" ? 0 : Math.max(0, window.scrollY + y - topEdge - 16);
      window.scrollTo({ top, behavior });
      return;
    }
    const heading = section.querySelector("h1, h2");
    const focus = section.querySelector("[data-anchor-focus]");
    const focusArea = focus ? focus.getBoundingClientRect() : bounds.height > available && heading
      ? heading.getBoundingClientRect()
      : bounds;
    const top = window.scrollY + focusArea.top + Math.min(focusArea.height, available) / 2 - topEdge - available / 2;
    window.scrollTo({ top: Math.max(0, top), behavior });
  }

  const initial = gallery ? "galeria" : requested || "inicio";
  const section = document.getElementById(initial);
  if (location.protocol !== "file:") {
    const baseElement = document.createElement("base");
    baseElement.href = base.href;
    document.head.prepend(baseElement);
    updateAddress(initial);
  }
  if (section && requested && !gallery) {
    const initialAddress = location.href;
    window.addEventListener("load", () => {
      if (location.href !== initialAddress) return;
      const animate = initial === "roteiros" && !reducedMotion.matches;
      centerTarget(section, animate ? "smooth" : "instant");
    }, { once: true });
  }

  // Rolagem suave, foco de teclado e fechamento do menu após navegar.
  document.querySelectorAll('a[href^="#"], a[data-section]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const href = link.dataset.section ? "#" + link.dataset.section : link.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length === 1) return;
      let target;
      try { target = document.getElementById(decodeURIComponent(href.slice(1))); } catch (_) { return; }
      if (!target) return;
      event.preventDefault();
      closeMenu();
      const behavior = reducedMotion.matches ? "instant" : "smooth";
      centerTarget(target, behavior);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      updateAddress(target.id);
    });
  });
}
