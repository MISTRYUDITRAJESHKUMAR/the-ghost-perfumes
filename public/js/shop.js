/**
 * ═══════════════════════════════════════════════════════════════
 *  THE GHOST PERFUMES — Shop Page Controller
 * ═══════════════════════════════════════════════════════════════
 *
 *  Manages the /shop.html page: grid loading, category & price
 *  filtering, sorting, search, pagination, quick-view modal,
 *  and add-to-cart actions.
 *
 *  Depends on:
 *    firebase-init.js  (GhostFirebase)
 *    products.js       (GhostProducts)
 *    cart.js           (GhostCart)
 *    animations.js     (GhostAnimations)
 *    app.js            (GhostApp — toast, modal helpers)
 * ═══════════════════════════════════════════════════════════════
 */

/* global GhostProducts, GhostCart, GhostAnimations, GhostApp */

const GhostShop = (function () {
  'use strict';

  // ── State ──────────────────────────────────────────
  let _allProducts    = [];
  let _filtered       = [];
  let _currentPage    = 1;
  const PER_PAGE      = 12;

  // ── DOM refs (cached after init) ───────────────────
  let _grid           = null;
  let _searchInput    = null;
  let _sortSelect     = null;
  let _categoryBtns   = null;
  let _priceMin       = null;
  let _priceMax       = null;
  let _paginationWrap = null;

  // ── Active filters ─────────────────────────────────
  let _activeCategory = 'all';
  let _activePriceMin = 0;
  let _activePriceMax = Infinity;
  let _activeSort     = 'newest';
  let _activeSearch   = '';

  // ────────────────────────────────────────────────────
  //  Initialise
  // ────────────────────────────────────────────────────
  async function init() {
    _grid           = document.getElementById('products-grid');
    _searchInput    = document.getElementById('shop-search');
    _sortSelect     = document.getElementById('shop-sort');
    _categoryBtns   = document.querySelectorAll('[data-category]');
    _priceMin       = document.getElementById('price-min');
    _priceMax       = document.getElementById('price-max');
    _paginationWrap = document.getElementById('shop-pagination');

    if (!_grid) return; // not on shop page

    // Read URL query params (?category=men, ?search=..., ?min=..., ?max=...)
    _parseUrlParams();

    _bindEvents();

    // Load products (realtime listener keeps cache fresh)
    GhostProducts.listenAll((products) => {
      _allProducts = products || [];
      _updateCategoryCounts();
      _applyFilters();
    });

    // Fallback if listener is slow
    _allProducts = (await GhostProducts.fetchAll()) || [];
    _updateCategoryCounts();
    _applyFilters();
  }

  function _parseUrlParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      if (cat) {
        _activeCategory = cat.toLowerCase().trim();
        if (_categoryBtns && _categoryBtns.length) {
          _categoryBtns.forEach(b => {
            b.classList.toggle('active', (b.dataset.category || '').toLowerCase().trim() === _activeCategory);
          });
        }
      }

      const q = params.get('search') || params.get('q');
      if (q) {
        _activeSearch = q.trim();
        if (_searchInput) _searchInput.value = _activeSearch;
      }

      const min = parseFloat(params.get('min'));
      if (!isNaN(min) && min >= 0) {
        _activePriceMin = min;
        if (_priceMin) _priceMin.value = min;
      }

      const max = parseFloat(params.get('max'));
      if (!isNaN(max) && max > 0) {
        _activePriceMax = max;
        if (_priceMax) _priceMax.value = max;
      }
    } catch (_) {}
  }

  function _updateCategoryCounts() {
    const counts = { all: _allProducts.length, unisex: 0, men: 0, women: 0 };
    _allProducts.forEach(p => {
      const cat = (p.category || '').toLowerCase().trim();
      if (counts[cat] !== undefined) counts[cat]++;
      else if (cat.includes('men') && !cat.includes('women')) counts.men++;
      else if (cat.includes('women')) counts.women++;
      else counts.unisex++;
    });

    const setBadge = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = count;
    };
    setBadge('count-all', counts.all);
    setBadge('count-unisex', counts.unisex);
    setBadge('count-men', counts.men);
    setBadge('count-women', counts.women);
  }

  // ────────────────────────────────────────────────────
  //  Event bindings
  // ────────────────────────────────────────────────────
  function _bindEvents() {
    // Search
    if (_searchInput) {
      let debounce;
      _searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          _activeSearch = _searchInput.value.trim();
          _currentPage  = 1;
          _applyFilters();
        }, 250);
      });
    }

    // Sort
    if (_sortSelect) {
      _sortSelect.addEventListener('change', () => {
        _activeSort  = _sortSelect.value;
        _currentPage = 1;
        _applyFilters();
      });
    }

    // Category buttons
    if (_categoryBtns.length) {
      _categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          _categoryBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          _activeCategory = (btn.dataset.category || 'all').toLowerCase().trim();
          _currentPage    = 1;
          _applyFilters();
        });
      });
    }

    // Live debounced price input
    let priceDebounce;
    const onPriceInput = () => {
      clearTimeout(priceDebounce);
      priceDebounce = setTimeout(() => {
        _syncPriceFromInputs();
      }, 350);
    };

    if (_priceMin) _priceMin.addEventListener('input', onPriceInput);
    if (_priceMax) _priceMax.addEventListener('input', onPriceInput);

    // Apply button
    const priceApply = document.getElementById('price-apply');
    if (priceApply) {
      priceApply.addEventListener('click', (e) => {
        e.preventDefault();
        _syncPriceFromInputs();
      });
    }

    // Quick price pills
    const pills = document.querySelectorAll('.price-pill');
    if (pills.length) {
      pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
          e.preventDefault();
          pills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          const min = parseFloat(pill.dataset.min || '0');
          const max = parseFloat(pill.dataset.max || '999999');

          if (_priceMin) _priceMin.value = min > 0 ? min : '';
          if (_priceMax) _priceMax.value = max < 999999 ? max : '';

          _activePriceMin = min;
          _activePriceMax = max;
          _currentPage = 1;
          _applyFilters();
        });
      });
    }

    // Reset filters
    const resetAllBtn = document.getElementById('filter-reset-all');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', (e) => {
        e.preventDefault();
        _resetAllFilters();
      });
    }

    const clearPriceBtn = document.getElementById('price-clear-btn');
    if (clearPriceBtn) {
      clearPriceBtn.addEventListener('click', (e) => {
        e.preventDefault();
        _resetPriceFilter();
      });
    }

    // Delegation — add-to-cart & quick-view on the grid
    if (_grid) {
      _grid.addEventListener('click', async (e) => {
        const addBtn = e.target.closest('.btn--add-cart');
        if (addBtn) {
          e.preventDefault();
          await _addToCartFromBtn(addBtn);
          return;
        }

        const qvBtn = e.target.closest('.btn--quick-view');
        if (qvBtn) {
          e.preventDefault();
          _openQuickView(qvBtn.dataset.productId);
        }
      });
    }
  }

  function _syncPriceFromInputs() {
    const minVal = _priceMin && _priceMin.value.trim() !== '' ? parseFloat(_priceMin.value) : 0;
    const maxVal = _priceMax && _priceMax.value.trim() !== '' ? parseFloat(_priceMax.value) : Infinity;

    _activePriceMin = isNaN(minVal) ? 0 : Math.max(0, minVal);
    _activePriceMax = isNaN(maxVal) ? Infinity : maxVal;

    // Toggle quick pill active state
    const pills = document.querySelectorAll('.price-pill');
    pills.forEach(p => {
      const pMin = parseFloat(p.dataset.min || 0);
      const pMax = parseFloat(p.dataset.max || 999999);
      const matches = Math.abs(pMin - _activePriceMin) < 1 &&
        ((_activePriceMax === Infinity && pMax >= 999999) || Math.abs(pMax - _activePriceMax) < 1);
      p.classList.toggle('active', matches);
    });

    _currentPage = 1;
    _applyFilters();
  }

  function _resetPriceFilter() {
    if (_priceMin) _priceMin.value = '';
    if (_priceMax) _priceMax.value = '';
    _activePriceMin = 0;
    _activePriceMax = Infinity;
    document.querySelectorAll('.price-pill').forEach((p, idx) => {
      p.classList.toggle('active', idx === 0);
    });
    _currentPage = 1;
    _applyFilters();
  }

  function _resetAllFilters() {
    _resetPriceFilter();
    _activeCategory = 'all';
    if (_categoryBtns) {
      _categoryBtns.forEach(b => {
        b.classList.toggle('active', (b.dataset.category || '').toLowerCase() === 'all');
      });
    }
    if (_searchInput) _searchInput.value = '';
    _activeSearch = '';
    if (_sortSelect) _sortSelect.value = 'newest';
    _activeSort = 'newest';
    _currentPage = 1;
    _applyFilters();
  }

  // ────────────────────────────────────────────────────
  //  Filtering pipeline
  // ────────────────────────────────────────────────────
  function _applyFilters() {
    let result = [..._allProducts];

    // Category (case-insensitive & robust)
    if (_activeCategory && _activeCategory !== 'all') {
      const targetCat = _activeCategory.toLowerCase().trim();
      result = result.filter(p => {
        const cat = (p.category || '').toLowerCase().trim();
        if (targetCat === 'men') return cat === 'men' || (cat.includes('men') && !cat.includes('women'));
        if (targetCat === 'women') return cat === 'women' || cat.includes('women');
        if (targetCat === 'unisex') return cat === 'unisex' || cat.includes('unisex') || !cat;
        return cat === targetCat;
      });
    }

    // Price
    if (_activePriceMin > 0 || _activePriceMax < Infinity) {
      result = result.filter(p => {
        const price = Number(p.salePrice || p.price || 0);
        return price >= _activePriceMin && price <= _activePriceMax;
      });
    }

    // Show/hide Clear Price link
    const clearPriceBtn = document.getElementById('price-clear-btn');
    if (clearPriceBtn) {
      clearPriceBtn.style.display = (_activePriceMin > 0 || _activePriceMax < Infinity) ? 'inline-block' : 'none';
    }

    // Search
    if (_activeSearch) {
      result = GhostProducts.searchByName(_activeSearch, result);
    }

    // Sort
    result = GhostProducts.sortProducts(result, _activeSort);

    _filtered = result;
    _renderPage();
  }

  // ────────────────────────────────────────────────────
  //  Pagination & render
  // ────────────────────────────────────────────────────
  function _renderPage() {
    const start  = (_currentPage - 1) * PER_PAGE;
    const page   = _filtered.slice(start, start + PER_PAGE);

    // Show result count
    const countEl = document.getElementById('shop-result-count');
    if (countEl) countEl.textContent = `${_filtered.length} product${_filtered.length !== 1 ? 's' : ''}`;

    // Render cards
    GhostProducts.renderCards(_grid, page);

    // Re-attach tilt
    GhostAnimations.initTiltCards();
    GhostAnimations.initLazyImages();

    // Pagination
    _renderPagination();
  }

  function _renderPagination() {
    if (!_paginationWrap) return;
    const totalPages = Math.ceil(_filtered.length / PER_PAGE);
    if (totalPages <= 1) { _paginationWrap.innerHTML = ''; return; }

    let html = '';

    // Prev
    html += `<button class="page-btn ${_currentPage === 1 ? 'disabled' : ''}" data-page="${_currentPage - 1}" ${_currentPage === 1 ? 'disabled' : ''}>&laquo;</button>`;

    // Page numbers (show max 7 around current)
    const startP = Math.max(1, _currentPage - 3);
    const endP   = Math.min(totalPages, _currentPage + 3);
    for (let i = startP; i <= endP; i++) {
      html += `<button class="page-btn ${i === _currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    // Next
    html += `<button class="page-btn ${_currentPage === totalPages ? 'disabled' : ''}" data-page="${_currentPage + 1}" ${_currentPage === totalPages ? 'disabled' : ''}>&raquo;</button>`;

    _paginationWrap.innerHTML = html;

    _paginationWrap.querySelectorAll('.page-btn:not(.disabled)').forEach(btn => {
      btn.addEventListener('click', () => {
        _currentPage = parseInt(btn.dataset.page, 10);
        _renderPage();
        // Scroll to top of grid
        _grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ────────────────────────────────────────────────────
  //  Quick View Modal
  // ────────────────────────────────────────────────────
  async function _openQuickView(productId) {
    const product = await GhostProducts.fetchById(productId);
    if (!product) return;

    const price     = product.salePrice || product.price;
    const hasDiscount = product.salePrice && product.salePrice < product.price;

    const modalHTML = `
      <div class="quick-view">
        <div class="quick-view__image">
          <img src="${_esc(product.images && product.images[0])}" alt="${_esc(product.name)}" />
        </div>
        <div class="quick-view__info">
          <h2>${_esc(product.name)}</h2>
          <p class="quick-view__category">${_esc(product.category)}</p>
          <div class="quick-view__price">
            ${hasDiscount ? `<span class="price--old">\$${product.price.toFixed(2)}</span>` : ''}
            <span class="price--current">\$${price.toFixed(2)}</span>
          </div>
          <p class="quick-view__desc">${_esc(product.shortDesc || product.description)}</p>

          ${product.sizes && product.sizes.length ? `
            <div class="quick-view__sizes">
              <label for="qv-size">Size</label>
              <select id="qv-size">
                ${product.sizes.map(s => `<option value="${s.ml}" data-price="${s.price}">${s.label} (${s.ml}ml)</option>`).join('')}
              </select>
            </div>` : ''}

          <div class="quick-view__actions">
            <button class="btn btn--primary btn--add-cart-qv"
              data-product-id="${product.id}"
              data-product-name="${_esc(product.name)}"
              data-product-price="${price}"
              data-product-image="${_esc(product.thumbnail || (product.images && product.images[0]) || '')}">
              Add to Cart
            </button>
            <a href="product.html?id=${product.id}" class="btn btn--ghost">View Details</a>
          </div>
        </div>
      </div>`;

    if (typeof GhostApp !== 'undefined' && GhostApp.openModal) {
      GhostApp.openModal(modalHTML, 'quick-view-modal');
    } else {
      _fallbackModal(modalHTML);
    }

    // Bind add-to-cart inside modal
    const addBtn = document.querySelector('.btn--add-cart-qv');
    if (addBtn) {
      addBtn.addEventListener('click', async () => {
        const sizeSelect = document.getElementById('qv-size');
        const finalPrice = sizeSelect
          ? parseFloat(sizeSelect.selectedOptions[0].dataset.price)
          : price;

        await GhostCart.addItem({
          productId: product.id,
          name:      product.name,
          price:     finalPrice,
          image:     product.thumbnail || (product.images && product.images[0]) || '',
          quantity:  1,
          size:      sizeSelect ? sizeSelect.value : null
        });

        if (typeof GhostApp !== 'undefined' && GhostApp.closeModal) {
          GhostApp.closeModal();
        }
      });
    }
  }

  /** Minimal fallback modal if GhostApp is not available */
  function _fallbackModal(html) {
    let overlay = document.getElementById('qv-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'qv-overlay';
      overlay.className = 'modal-overlay active';
      document.body.appendChild(overlay);
    }
    overlay.innerHTML = `
      <div class="modal-content">
        <button class="modal-close" aria-label="Close">&times;</button>
        ${html}
      </div>`;
    overlay.classList.add('active');
    document.body.classList.add('modal-open');

    overlay.querySelector('.modal-close').addEventListener('click', () => {
      overlay.classList.remove('active');
      document.body.classList.remove('modal-open');
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.classList.remove('modal-open');
      }
    });
  }

  // ────────────────────────────────────────────────────
  //  Add to cart from card button
  // ────────────────────────────────────────────────────
  async function _addToCartFromBtn(btn) {
    const card = btn.closest('.product-card');
    const img  = card ? card.querySelector('.product-card__image') : null;

    await GhostCart.addItem({
      productId: btn.dataset.productId,
      name:      btn.dataset.productName,
      price:     parseFloat(btn.dataset.productPrice),
      image:     img ? (img.src || img.dataset.src || '') : '',
      quantity:  1
    });
  }

  // ────────────────────────────────────────────────────
  //  Utility
  // ────────────────────────────────────────────────────
  function _esc(s) {
    if (!s) return '';
    const el = document.createElement('span');
    el.textContent = s;
    return el.innerHTML;
  }

  // ────────────────────────────────────────────────────
  //  Public API
  // ────────────────────────────────────────────────────
  return Object.freeze({
    init
  });
})();
