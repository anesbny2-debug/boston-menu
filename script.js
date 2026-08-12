/* ==========================================================================
   BOSTON — Fast Food Menu
   script.js

   Everything here is data-driven. To add / edit / remove menu items or
   categories, only touch data.json — this file never needs to change.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- DOM references ---------- */
  const tabsContainer = document.getElementById('tabsContainer');
  const menuGrid       = document.getElementById('menuGrid');
  const emptyState     = document.getElementById('emptyState');
  const resultsBar     = document.getElementById('resultsBar');
  const resultsText    = document.getElementById('resultsText');
  const searchInput    = document.getElementById('searchInput');
  const searchClear    = document.getElementById('searchClear');
  const brandTagline   = document.getElementById('brandTagline');
  const locationBtn    = document.getElementById('locationBtn');

  /* ---------- App state ---------- */
  let menuData = { restaurant: {}, categories: [], items: [] };
  let activeCategory = 'all';
  let searchQuery = '';

  /* ==========================================================================
     Data loading
     ========================================================================== */

  async function loadMenuData() {
    try {
      const response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to load data.json (' + response.status + ')');
      menuData = await response.json();

      applyRestaurantInfo();
      renderTabs();
      renderItems();
    } catch (err) {
      console.error('Menu data could not be loaded:', err);
      menuGrid.innerHTML =
        '<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px 0;">' +
        'The menu could not be loaded right now. Please refresh the page.' +
        '</p>';
    }
  }

  function applyRestaurantInfo() {
    const info = menuData.restaurant || {};
    if (info.tagline) brandTagline.textContent = info.tagline;
    if (info.name) document.title = info.name + ' — Fast Food Menu';
  }

  /* ==========================================================================
     Tabs (built dynamically from data.json "categories")
     ========================================================================== */

  function renderTabs() {
    const categories = menuData.categories || [];

    // "All" tab first, then one tab per category defined in data.json
    const allTabs = [{ id: 'all', label: 'All', icon: '🍽️' }, ...categories];

    tabsContainer.innerHTML = allTabs
      .map(function (cat) {
        const isActive = cat.id === activeCategory;
        return (
          '<button class="tab-btn' + (isActive ? ' active' : '') + '" ' +
          'data-category="' + cat.id + '" ' +
          'aria-pressed="' + isActive + '">' +
          '<span class="tab-icon">' + cat.icon + '</span>' +
          '<span>' + cat.label + '</span>' +
          '</button>'
        );
      })
      .join('');

    // Attach click handlers
    tabsContainer.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-category');
        renderTabs();   // re-render so the "active" state updates
        renderItems();
      });
    });
  }

  /* ==========================================================================
     Filtering logic (category + live search)
     ========================================================================== */

  function getFilteredItems() {
    const items = menuData.items || [];
    const query = searchQuery.trim().toLowerCase();

    return items.filter(function (item) {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) return false;

      if (!query) return true;

      const haystack = (item.name + ' ' + item.description).toLowerCase();
      return haystack.includes(query);
    });
  }

  /* ==========================================================================
     Rendering item cards
     ========================================================================== */

  function renderItems() {
    const filtered = getFilteredItems();

    // Results counter (only shown while searching)
    if (searchQuery.trim()) {
      resultsBar.hidden = false;
      resultsText.textContent = filtered.length + ' result' + (filtered.length === 1 ? '' : 's') +
        ' for "' + searchQuery.trim() + '"';
    } else {
      resultsBar.hidden = true;
    }

    if (filtered.length === 0) {
      menuGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;

    menuGrid.innerHTML = filtered.map(buildCardHTML).join('');

    // Wire up skeleton-to-image swap for cards that have a valid image path
    filtered.forEach(function (item) {
      if (!item.image) return; // no image path -> permanent placeholder, nothing to load
      const img = document.getElementById('img-' + item.id);
      if (!img) return;

      img.addEventListener('load', function () {
        img.classList.add('loaded');
        const skeleton = document.getElementById('skeleton-' + item.id);
        if (skeleton) skeleton.remove();
      });

      img.addEventListener('error', function () {
        // Broken path: keep the skeleton/placeholder visible, hide the broken <img>
        img.style.display = 'none';
      });
    });
  }

  function buildCardHTML(item) {
    const categoryMeta = (menuData.categories || []).find(function (c) { return c.id === item.category; });
    const categoryLabel = categoryMeta ? categoryMeta.label : item.category;
    const categoryIcon = categoryMeta ? categoryMeta.icon : '🍽️';
    const price = formatPrice(item.price);
    const badgeClass = item.badge && item.badge.toLowerCase() === 'spicy' ? 'badge spicy' : 'badge';

    const mediaHTML = item.image
      ? (
          '<div class="skeleton" id="skeleton-' + item.id + '"><span class="placeholder-icon">' + categoryIcon + '</span></div>' +
          '<img id="img-' + item.id + '" src="' + escapeAttr(item.image) + '" alt="' + escapeAttr(item.name) + '" loading="lazy">'
        )
      : (
          '<div class="skeleton"><span class="placeholder-icon">' + categoryIcon + '</span></div>'
        );

    return (
      '<article class="item-card">' +
        '<div class="card-media">' +
          (item.badge ? '<span class="' + badgeClass + '">' + escapeHTML(item.badge) + '</span>' : '') +
          mediaHTML +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-top-row">' +
            '<h3 class="card-name">' + escapeHTML(item.name) + '</h3>' +
          '</div>' +
          '<p class="card-desc">' + escapeHTML(item.description) + '</p>' +
          '<div class="card-footer">' +
            '<span class="price-tag">' + price + '<span class="price-currency">DA</span></span>' +
            '<span class="category-chip">' + categoryIcon + ' ' + escapeHTML(categoryLabel) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ==========================================================================
     Helpers
     ========================================================================== */

  function formatPrice(value) {
    const num = Number(value) || 0;
    // Thousands separator for readability, e.g. 1050 -> "1,050"
    return num.toLocaleString('en-US');
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return escapeHTML(str).replace(/"/g, '&quot;');
  }

  function debounce(fn, delay) {
    let timer;
    return function () {
      clearTimeout(timer);
      const args = arguments;
      timer = setTimeout(function () { fn.apply(null, args); }, delay);
    };
  }

  /* ==========================================================================
     Event listeners
     ========================================================================== */

  const handleSearchInput = debounce(function () {
    searchQuery = searchInput.value;
    searchClear.hidden = searchQuery.length === 0;
    renderItems();
  }, 150);

  searchInput.addEventListener('input', handleSearchInput);

  searchClear.addEventListener('click', function () {
    searchInput.value = '';
    searchQuery = '';
    searchClear.hidden = true;
    renderItems();
    searchInput.focus();
  });

  // "Find Us" button — placeholder link. Replace href with a real Google Maps
  // link or scroll-to-contact-section behavior as needed.
  locationBtn.addEventListener('click', function (e) {
    if (locationBtn.getAttribute('href') === '#') {
      e.preventDefault();
      alert('📍 BOSTON — Add your restaurant address / Google Maps link here.');
    }
  });

  /* ---------- Init ---------- */
  loadMenuData();
})();
