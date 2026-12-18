// Usa a URL da pasta ao abrir a página inicial por um link antigo.
if (/^https?:$/.test(location.protocol) && location.pathname.endsWith("/index.html")) {
  const directory = location.pathname.slice(0, -"index.html".length);
  history.replaceState(history.state, "", directory + location.search + location.hash);
}

function setupAnchorScrolling(header, closeMenu) {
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

  const initialHash = window.location.hash;
  if (initialHash) {
    window.addEventListener("load", () => {
      const section = document.getElementById(initialHash.slice(1));
      if (section && window.location.hash === initialHash) centerTarget(section, "instant");
    }, { once: true });
  }

  // Rolagem suave, foco de teclado e fechamento do menu após navegar.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const href = link.getAttribute("href");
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
      try { window.history.replaceState(null, "", href); } catch (_) { /* file:// */ }
    });
  });
}
