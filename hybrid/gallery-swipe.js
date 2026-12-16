/* Native horizontal scroll with optional visible single-tap controls. */
(() => {
  "use strict";
  const mobile = matchMedia("(max-width:600px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const gallery of document.querySelectorAll(".owner-gallery[data-lh-swipe-gallery]")) {
    const track = gallery.querySelector(".owner-gallery-grid");
    if (!track) continue;
    const slides = [...track.querySelectorAll(":scope > figure")];
    if (slides.length < 2) continue;
    const controls = document.createElement("div");
    controls.className = "lh-gallery-controls";
    const previous = document.createElement("button");
    const next = document.createElement("button");
    const status = document.createElement("span");
    previous.type = next.type = "button";
    previous.textContent = "← Назад";
    next.textContent = "Далее →";
    previous.setAttribute("aria-label", "Предыдущее фото");
    next.setAttribute("aria-label", "Следующее фото");
    status.setAttribute("aria-live", "polite");
    controls.append(previous, status, next);
    track.after(controls);
    gallery.classList.add("lh-gallery-enabled");
    let active = 0, pending = false;
    function positions() {
      const left = track.getBoundingClientRect().left;
      return slides.map(slide => slide.getBoundingClientRect().left - left + track.scrollLeft);
    }
    function refresh() {
      pending = false;
      if (!mobile.matches) { track.removeAttribute("tabindex"); return; }
      track.tabIndex = 0;
      const offsets = positions();
      active = offsets.reduce((best, x, i) =>
        Math.abs(x - track.scrollLeft) < Math.abs(offsets[best] - track.scrollLeft) ? i : best, 0);
      previous.disabled = active === 0;
      next.disabled = active === slides.length - 1;
      const label = (active + 1) + " / " + slides.length;
      if (status.textContent !== label) status.textContent = label;
    }
    function go(index) {
      if (!mobile.matches) return;
      const target = Math.max(0, Math.min(slides.length - 1, index));
      track.scrollTo({left: positions()[target], behavior: reduced.matches ? "auto" : "smooth"});
    }
    previous.addEventListener("click", () => go(active - 1));
    next.addEventListener("click", () => go(active + 1));
    track.addEventListener("scroll", () => {
      if (!pending) { pending = true; requestAnimationFrame(refresh); }
    }, {passive: true});
    track.addEventListener("keydown", event => {
      if (!mobile.matches || event.target !== track || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      go(active + (event.key === "ArrowRight" ? 1 : -1));
    });
    addEventListener("resize", refresh, {passive: true});
    mobile.addEventListener?.("change", refresh);
    refresh();
  }
})();
