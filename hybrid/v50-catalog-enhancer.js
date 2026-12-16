/* V50 Non-Car-Inclusive Catalog Enhancer: Subcategory/Provenance Filters, Rich Detail Specs & Separated Mechanisms (CSP-safe) */
(() => {
  'use strict';

  const store = window.LHMarketplaceStore;
  const root = document.getElementById('v46-marketplace-root');
  if (!store || !root) return;

  const byId = id => document.getElementById(id);
  const catSelect = byId('mkt-category');
  const subSelect = byId('mkt-subcategory');
  const provSelect = byId('mkt-provenance');
  const sortSelect = byId('mkt-sort');
  const resetBtn = byId('mkt-reset');
  const emptyResetBtn = byId('mkt-empty-reset');
  const gridEl = byId('mkt-grid');
  const detailBody = byId('mkt-detail-body');
  const detailDialog = byId('mkt-detail-dialog');
  const catContextEl = byId('mkt-cat-context');
  const mechRoot = byId('v50-mechanisms-strip');
  const statusEl = byId('mkt-status');

  if (!catSelect || !sortSelect || !gridEl) return;

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'hidden') node.hidden = Boolean(v);
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.append(child);
    }
    return node;
  }

  function populateSubcategories() {
    if (!subSelect) return;
    const prev = subSelect.value;
    const catMeta = store.getCategoryMeta(catSelect.value);
    const subs = catMeta
      ? (catMeta.subcategories || [])
      : [...new Set(store.TAXONOMY.flatMap(t => t.subcategories || []))];

    subSelect.replaceChildren(el('option', { value: 'all', textContent: 'Все подкатегории' }));
    for (const sc of subs) {
      subSelect.append(el('option', { value: sc, textContent: sc }));
    }
    if (subs.includes(prev)) {
      subSelect.value = prev;
    } else {
      subSelect.value = 'all';
      store.setExtraFilters({ subcategory: 'all' });
    }
  }

  function radarBadgeText(catMeta) {
    if (!catMeta) return '';
    if (catMeta.radarProposedGaps?.length && !catMeta.radarAssets?.length && !catMeta.radarReviewOnly?.length) {
      return `RADAR: предложено расширение (${catMeta.radarProposedGaps.join(', ')}) · спецпроект RFQ`;
    }
    if (catMeta.radarReviewOnly?.length) {
      return `RADAR: REVIEW_ONLY (${catMeta.radarReviewOnly.join(', ')}) · обязательна правовая проверка`;
    }
    return `RADAR v3: product=${catMeta.radarProduct || 'review'} · assets=[${(catMeta.radarAssets || []).join(', ')}]`;
  }

  function renderCategoryContext() {
    if (!catContextEl) return;
    catContextEl.replaceChildren();
    catContextEl.hidden = true;
  }

  function decorateGridCards() {
    for (const card of gridEl.querySelectorAll('.v46-lot-card[data-lot-id]')) {
      if (card.dataset.v50Decorated === '1') continue;
      card.dataset.v50Decorated = '1';
      const item = store.getById(card.dataset.lotId);
      if (!item) continue;
      card.dataset.itemKind = item.kind;
      const badge = card.querySelector('.v46-lot-badge');
      if (badge) {
        if (item.kind === 'reference') {
          badge.classList.remove('v46-lot-badge--test');
          badge.classList.add('v46-lot-badge--ref');
        } else if (item.kind === 'bespoke_rfq') {
          badge.classList.remove('v46-lot-badge--test');
          badge.classList.add('v46-lot-badge--rfq');
        }
      }
      const priceEl = card.querySelector('.v46-lot-price');
      if (priceEl && !Number.isFinite(item.priceRub)) {
        priceEl.classList.add('v50-price-on-request');
        if (item.kind === 'bespoke_rfq') {
          priceEl.textContent = 'По запросу';
        }
      }
    }
  }

  function enrichDetailModal() {}

  function renderMechanismsStrip() {
    if (!mechRoot || !Array.isArray(store.FINANCING_MECHANISMS)) return;
    const cards = store.FINANCING_MECHANISMS.map(m =>
      el('article', { className: 'v50-mech-card', 'data-mechanism': m.id }, [
        el('span', { className: 'v46-pill', textContent: m.badge }),
        el('h3', { textContent: m.label }),
        el('p', { textContent: m.description }),
        el('a', { className: 'v46-btn', href: m.route, textContent: 'Перейти →' })
      ])
    );
    mechRoot.replaceChildren(
      el('div', { className: 'v46-toolbar' }, [
        el('div', {}, [
          el('h2', { textContent: 'Финансирование' }),
          null
        ])
      ]),
      el('div', { className: 'v50-mech-grid' }, cards)
    );
  }

  function triggerGridRerender() {
    sortSelect.dispatchEvent(new Event('change', { bubbles: true }));
    decorateGridCards();
    renderCategoryContext();
  }

  /* Legacy URL params support (?cat=rail-water, ?cat=return, ?subcat=..., ?provenance=...) */
  try {
    const params = new URLSearchParams(location.search);
    const legacyCat = params.get('cat');
    if (legacyCat === 'rail-water' && catSelect.value === 'all') {
      catSelect.value = 'rail';
    }
    const qSub = params.get('subcat');
    const qProv = params.get('provenance');
    if (qProv && provSelect && [...provSelect.options].some(o => o.value === qProv)) {
      provSelect.value = qProv;
      store.setExtraFilters({ provenance: qProv });
    }
    populateSubcategories();
    if (qSub && subSelect && [...subSelect.options].some(o => o.value === qSub)) {
      subSelect.value = qSub;
      store.setExtraFilters({ subcategory: qSub });
    }
  } catch {
    populateSubcategories();
  }

  catSelect.addEventListener('change', () => {
    populateSubcategories();
    renderCategoryContext();
  });

  root.querySelectorAll('.v46-tax-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      queueMicrotask(() => {
        populateSubcategories();
        renderCategoryContext();
      });
    });
  });

  if (subSelect) {
    subSelect.addEventListener('change', () => {
      store.setExtraFilters({ subcategory: subSelect.value });
      triggerGridRerender();
    });
  }

  if (provSelect) {
    provSelect.addEventListener('change', () => {
      store.setExtraFilters({ provenance: provSelect.value });
      triggerGridRerender();
    });
  }

  const resetExtra = () => {
    store.resetExtraFilters();
    if (provSelect) provSelect.value = 'all';
    if (subSelect) subSelect.value = 'all';
    queueMicrotask(() => {
      populateSubcategories();
      renderCategoryContext();
    });
  };
  if (resetBtn) resetBtn.addEventListener('click', resetExtra, true);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetExtra, true);

  const gridObserver = new MutationObserver(() => decorateGridCards());
  gridObserver.observe(gridEl, { childList: true });

  if (detailBody && detailDialog) {
    const modalObserver = new MutationObserver(() => {
      if (detailDialog.open) enrichDetailModal();
    });
    modalObserver.observe(detailBody, { childList: true });
  }

  renderMechanismsStrip();
  decorateGridCards();
  renderCategoryContext();
  if (store.getExtraFilters().provenance !== 'all' || store.getExtraFilters().subcategory !== 'all' || catSelect.value !== 'all') {
    triggerGridRerender();
  }
  if (statusEl && !statusEl.textContent.trim()) {
    statusEl.textContent = `Найдено позиций: ${gridEl.querySelectorAll('.v46-lot-card').length}`;
  }
})();
