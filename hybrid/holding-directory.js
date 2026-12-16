(() => {
  'use strict';
  function revealSection() {
    const id = location.hash.slice(1);
    if (!/^[a-z-]+$/.test(id)) return;
    const section = document.getElementById(id);
    if (section instanceof HTMLDetailsElement) section.open = true;
  }
  addEventListener('hashchange', revealSection);
  revealSection();
})();
