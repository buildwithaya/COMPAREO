/* ==========================================================================
   Compareo — UI Controller (Hardened & Clean)
   Handles live search, paste-link detection, marketplace filter pills,
   min/max price range, sorting, Grid/Table toggle, skeleton loading,
   inline marketplace SVG logos, and guaranteed image fallbacks.
   ========================================================================== */

(() => {
  'use strict';

  const api = window.CompareoAffiliateAPI;

  const state = {
    query: 'iPhone 15',
    marketplace: 'ALL',
    minPrice: null,
    maxPrice: null,
    sortBy: 'cheapest',
    view: 'grid',
    isLoading: false,
    items: []
  };

  const el = {
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    mastheadSearchForm: document.getElementById('mastheadSearchForm'),
    mastheadSearchInput: document.getElementById('mastheadSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    pasteLinkBtn: document.getElementById('pasteLinkBtn'),
    focusSearchBtn: document.getElementById('focusSearchBtn'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNav: document.getElementById('mobileNav'),
    chipBtns: Array.from(document.querySelectorAll('.chip-btn')),
    linkNotice: document.getElementById('linkNotice'),
    linkNoticeText: document.getElementById('linkNoticeText'),
    statMinPrice: document.getElementById('statMinPrice'),
    statMinMeta: document.getElementById('statMinMeta'),
    statAvgPrice: document.getElementById('statAvgPrice'),
    statAvgMeta: document.getElementById('statAvgMeta'),
    statSavings: document.getElementById('statSavings'),
    statSavingsMeta: document.getElementById('statSavingsMeta'),
    mpPills: Array.from(document.querySelectorAll('.mp-pill')),
    sortSelect: document.getElementById('sortSelect'),
    viewBtns: Array.from(document.querySelectorAll('.view-btn')),
    resultsHeading: document.getElementById('resultsHeading'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    skeletonContainer: document.getElementById('skeletonContainer'),
    resultsGrid: document.getElementById('resultsGrid'),
    resultsTableWrap: document.getElementById('resultsTableWrap'),
    resultsTableBody: document.getElementById('resultsTableBody'),
    emptyState: document.getElementById('emptyState'),
    emptyResetBtn: document.getElementById('emptyResetBtn')
  };

  // Inline Marketplace SVG Logos
  const MP_LOGOS = {
    Shopee: '<svg class="mp-logo-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EE4D2D" d="M4 7h16l-1.2 13.2A2 2 0 0 1 16.8 22H7.2a2 2 0 0 1-2-1.8L4 7z"/><path fill="none" stroke="#EE4D2D" stroke-width="2" d="M8.5 7a3.5 3.5 0 0 1 7 0"/><text x="12" y="17.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff" font-family="Arial,sans-serif">S</text></svg>',
    Tokopedia: '<svg class="mp-logo-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="16" rx="3" fill="#03AC0E"/><path fill="none" stroke="#03AC0E" stroke-width="2" d="M8 6a4 4 0 0 1 8 0"/><circle cx="9.2" cy="13.5" r="2.1" fill="#fff"/><circle cx="14.8" cy="13.5" r="2.1" fill="#fff"/><circle cx="9.2" cy="13.5" r="0.9" fill="#03AC0E"/><circle cx="14.8" cy="13.5" r="0.9" fill="#03AC0E"/></svg>',
    Lazada: '<svg class="mp-logo-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#2563EB" d="M12 20.5 3.5 15V7.8L8.2 5l3.8 2.4L15.8 5l4.7 2.8V15L12 20.5z"/><path fill="#F97316" d="M12 20.5V7.4L15.8 5l4.7 2.8V15L12 20.5z" opacity=".88"/></svg>',
    Blibli: '<svg class="mp-logo-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4" fill="#0095DA"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="Arial,sans-serif">B</text></svg>'
  };

  // Fallback local images when remote image URLs fail
  const getFallbackImage = (category) => {
    const map = {
      'iPhone 15': 'assets/ip.png',
      'Mechanical Keyboard': 'assets/logitech_mouse.jpg',
      'Air Fryer': 'assets/home.png',
      'Skincare': 'assets/skin.png',
      'Sepatu Lari': 'assets/oxford_shoes.jpg'
    };
    return map[category] || 'assets/shoping.png';
  };

  // Formatters
  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);

  const formatSold = (count) => {
    if (count >= 1000) {
      const k = (count / 1000).toFixed(count >= 10000 ? 0 : 1).replace('.', ',');
      return `${k}rb terjual`;
    }
    return `${count} terjual`;
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const mpSlug = (mp) => String(mp || '').toLowerCase();

  let noticeTimer = null;
  const showNotice = (text) => {
    if (!el.linkNotice || !el.linkNoticeText) return;
    el.linkNoticeText.textContent = text;
    el.linkNotice.classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.linkNotice.classList.remove('show'), 4200);
  };

  // Detect pasted marketplace URL
  const parseMarketplaceLink = (raw) => {
    const trimmed = String(raw || '').trim();
    if (!/^https?:\/\//i.test(trimmed)) return null;

    const lower = trimmed.toLowerCase();
    let source = null;
    if (lower.includes('shopee.co.id')) source = 'Shopee';
    else if (lower.includes('tokopedia.com')) source = 'Tokopedia';
    else if (lower.includes('lazada.co.id')) source = 'Lazada';
    else if (lower.includes('blibli.com')) source = 'Blibli';

    if (!source) return null;

    const cleaned = decodeURIComponent(lower)
      .replace(/https?:\/\/[^/]+/, '')
      .replace(/[^a-z0-9]+/g, ' ');

    const categories = ['iPhone 15', 'Mechanical Keyboard', 'Air Fryer', 'Skincare', 'Sepatu Lari'];
    const match = categories.find((cat) =>
      cat.toLowerCase().split(' ').some((word) => word.length > 2 && cleaned.includes(word))
    );

    return { source, query: match || 'iPhone 15' };
  };

  // Guarantee consistent sort order
  const sortItems = (list) => {
    const sorted = [...list];
    switch (state.sortBy) {
      case 'cheapest':
        sorted.sort((a, b) => a.price - b.price || b.rating - a.rating);
        break;
      case 'expensive':
        sorted.sort((a, b) => b.price - a.price || b.rating - a.rating);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.soldCount - a.soldCount);
        break;
      case 'sold':
        sorted.sort((a, b) => b.soldCount - a.soldCount || a.price - b.price);
        break;
      default:
        sorted.sort((a, b) => a.price - b.price);
    }
    return sorted;
  };

  // Update Bento Summary Strip
  const updateBento = (items) => {
    if (!el.statMinPrice || !el.statAvgPrice || !el.statSavings) return;

    if (!items.length) {
      el.statMinPrice.textContent = '—';
      el.statMinMeta.textContent = 'Tidak ada listing cocok';
      el.statAvgPrice.textContent = '—';
      el.statAvgMeta.textContent = '0 produk dibandingkan';
      el.statSavings.textContent = '—';
      el.statSavingsMeta.textContent = 'Selisih termurah vs termahal';
      return;
    }

    const byPrice = [...items].sort((a, b) => a.price - b.price);
    const minItem = byPrice[0];
    const maxItem = byPrice[byPrice.length - 1];
    const avg = Math.round(items.reduce((sum, p) => sum + p.price, 0) / items.length);
    const savings = maxItem.price - minItem.price;
    const pct = maxItem.price > 0 ? Math.round((savings / maxItem.price) * 100) : 0;

    el.statMinPrice.textContent = formatRupiah(minItem.price);
    el.statMinMeta.innerHTML = `di <strong>${escapeHtml(minItem.marketplace)}</strong> · ${escapeHtml(minItem.location)}`;

    el.statAvgPrice.textContent = formatRupiah(avg);
    el.statAvgMeta.textContent = `Dari ${items.length} listing aktif`;

    el.statSavings.textContent = formatRupiah(savings);
    el.statSavingsMeta.innerHTML = savings > 0
      ? `<span class="save-badge"><i class="ri-arrow-down-line"></i> ${pct}% lebih hemat</span> vs termahal`
      : 'Semua listing memiliki harga yang sama';
  };

  // Render Grid View
  const renderGrid = (items, minPrice) => {
    if (!el.resultsGrid) return;
    el.resultsGrid.innerHTML = items.map((item) => {
      const isCheapest = item.price === minPrice;
      const slug = mpSlug(item.marketplace);
      const logoSvg = MP_LOGOS[item.marketplace] || '';
      const fallbackImg = getFallbackImage(item.category);

      return `
        <article class="product-card ${isCheapest ? 'is-cheapest' : ''}">
          <div class="card-media">
            <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallbackImg}';">
            ${isCheapest ? `<span class="cheapest-badge"><i class="ri-check-line"></i> Paling Hemat</span>` : ''}
          </div>
          <div class="card-body">
            <span class="mp-badge ${slug}">
              ${logoSvg}
              ${escapeHtml(item.marketplace)}
            </span>

            <h3 class="card-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h3>

            <div class="card-price tabular">${formatRupiah(item.price)}</div>

            <div class="card-meta">
              <div class="meta-line">
                <span class="rating-inline tabular">
                  <i class="ri-star-fill"></i> ${item.rating.toFixed(1)}
                </span>
                <span class="tabular">${formatSold(item.soldCount)}</span>
              </div>
              <div class="meta-line">
                <span class="loc-inline">
                  <i class="ri-map-pin-line"></i> ${escapeHtml(item.location)}
                </span>
              </div>
            </div>

            <a href="${escapeHtml(item.affiliateUrl)}" target="_blank" rel="noopener noreferrer" class="card-cta">
              <span>Beli di ${escapeHtml(item.marketplace)}</span>
              <i class="ri-arrow-right-up-line"></i>
            </a>
          </div>
        </article>
      `;
    }).join('');
  };

  // Render Side-by-Side Table View
  const renderTable = (items, minPrice) => {
    if (!el.resultsTableBody) return;
    el.resultsTableBody.innerHTML = items.map((item) => {
      const isCheapest = item.price === minPrice;
      const diff = item.price - minPrice;
      const slug = mpSlug(item.marketplace);
      const logoSvg = MP_LOGOS[item.marketplace] || '';
      const fallbackImg = getFallbackImage(item.category);

      return `
        <tr class="${isCheapest ? 'is-cheapest' : ''}">
          <td>
            <div class="tbl-product">
              <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" class="tbl-thumb" loading="lazy" onerror="this.onerror=null;this.src='${fallbackImg}';">
              <div class="tbl-name">${escapeHtml(item.title)}</div>
            </div>
          </td>
          <td>
            <span class="mp-badge ${slug}">
              ${logoSvg}
              ${escapeHtml(item.marketplace)}
            </span>
          </td>
          <td>
            <div class="tbl-price tabular">${formatRupiah(item.price)}</div>
            ${isCheapest
              ? `<span class="tbl-cheapest-pill"><i class="ri-check-line"></i> Paling Hemat</span>`
              : `<div class="tbl-diff tabular">+${formatRupiah(diff)}</div>`}
          </td>
          <td>
            <div class="rating-inline tabular"><i class="ri-star-fill"></i> ${item.rating.toFixed(1)}</div>
            <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:2px;" class="tabular">${formatSold(item.soldCount)}</div>
          </td>
          <td>
            <span class="loc-inline" style="font-size:0.8rem;">
              <i class="ri-map-pin-line"></i> ${escapeHtml(item.location)}
            </span>
          </td>
          <td style="text-align:right;">
            <a href="${escapeHtml(item.affiliateUrl)}" target="_blank" rel="noopener noreferrer" class="tbl-cta">
              <span>Beli di ${escapeHtml(item.marketplace)}</span>
              <i class="ri-arrow-right-up-line"></i>
            </a>
          </td>
        </tr>
      `;
    }).join('');
  };

  // Sync active controls
  const syncControls = () => {
    const q = state.query.trim().toLowerCase();
    el.chipBtns.forEach((btn) => {
      btn.classList.toggle('active', String(btn.dataset.query || '').toLowerCase() === q);
    });
    if (el.clearSearchBtn) {
      el.clearSearchBtn.classList.toggle('visible', state.query.length > 0);
    }

    const hasFilter =
      state.marketplace !== 'ALL' ||
      state.sortBy !== 'cheapest';
    if (el.resetFiltersBtn) {
      el.resetFiltersBtn.classList.toggle('hidden', !hasFilter);
    }
  };

  // Draw UI
  const render = () => {
    syncControls();

    if (state.isLoading) {
      if (el.skeletonContainer) el.skeletonContainer.classList.remove('hidden');
      if (el.resultsGrid) el.resultsGrid.classList.add('hidden');
      if (el.resultsTableWrap) el.resultsTableWrap.classList.add('hidden');
      if (el.emptyState) el.emptyState.classList.add('hidden');
      return;
    }

    if (el.skeletonContainer) el.skeletonContainer.classList.add('hidden');
    updateBento(state.items);

    const label = state.query.trim() ? `"${escapeHtml(state.query.trim())}"` : 'Semua Produk';
    if (el.resultsHeading) {
      el.resultsHeading.innerHTML = `${state.items.length} hasil perbandingan <span>${label}</span>`;
    }

    if (!state.items.length) {
      if (el.resultsGrid) el.resultsGrid.classList.add('hidden');
      if (el.resultsTableWrap) el.resultsTableWrap.classList.add('hidden');
      if (el.emptyState) el.emptyState.classList.remove('hidden');
      return;
    }

    if (el.emptyState) el.emptyState.classList.add('hidden');
    const minPrice = Math.min(...state.items.map((p) => p.price));

    if (state.view === 'grid') {
      if (el.resultsTableWrap) el.resultsTableWrap.classList.add('hidden');
      if (el.resultsGrid) el.resultsGrid.classList.remove('hidden');
      renderGrid(state.items, minPrice);
    } else {
      if (el.resultsGrid) el.resultsGrid.classList.add('hidden');
      if (el.resultsTableWrap) el.resultsTableWrap.classList.remove('hidden');
      renderTable(state.items, minPrice);
    }
  };

  // Load via Affiliate API service with safe fallback sorting
  let requestSeq = 0;
  let loadTimer = null;
  const loadResults = async (withSkeleton = false, scrollToResults = false) => {
    const seq = ++requestSeq;

    if (withSkeleton) {
      state.isLoading = true;
      render();
    }

    let products = [];
    try {
      if (api && typeof api.fetchProducts === 'function') {
        products = await api.fetchProducts(state.query, {
          marketplace: state.marketplace,
          minPrice: state.minPrice,
          maxPrice: state.maxPrice,
          sortBy: state.sortBy
        });
      }
    } catch (err) {
      console.error('Compareo fetch error:', err);
      products = [];
    }

    if (seq !== requestSeq) return; // ignore stale response
    const sorted = sortItems(products);

    clearTimeout(loadTimer);
    if (withSkeleton) {
      loadTimer = setTimeout(() => {
        if (seq !== requestSeq) return;
        state.items = sorted;
        state.isLoading = false;
        render();
        if (scrollToResults) {
          const target = document.getElementById('hasil');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 280);
    } else {
      state.items = sorted;
      state.isLoading = false;
      render();
    }
  };

  const handleSearch = (rawQuery, scrollToResults = false, useSkeleton = true) => {
    const parsed = parseMarketplaceLink(rawQuery);
    if (parsed) {
      state.query = parsed.query;
      if (el.searchInput) el.searchInput.value = parsed.query;
      showNotice(`Link ${parsed.source} terdeteksi — menampilkan perbandingan "${parsed.query}"`);
    } else {
      state.query = String(rawQuery || '');
      if (el.searchInput && el.searchInput.value !== state.query) {
        el.searchInput.value = state.query;
      }
    }
    loadResults(useSkeleton, scrollToResults);
  };

  const resetFilters = (clearQuery = false) => {
    state.marketplace = 'ALL';
    state.minPrice = null;
    state.maxPrice = null;
    state.sortBy = 'cheapest';
    if (el.minPriceInput) el.minPriceInput.value = '';
    if (el.maxPriceInput) el.maxPriceInput.value = '';
    if (el.sortSelect) el.sortSelect.value = 'cheapest';
    el.mpPills.forEach((p) => p.classList.toggle('active', p.dataset.mp === 'ALL'));

    if (clearQuery) {
      state.query = '';
      if (el.searchInput) el.searchInput.value = '';
      loadResults(true, false);
    } else {
      loadResults(false, false);
    }
  };

  const parsePriceInput = (inputEl) => {
    if (!inputEl) return null;
    const raw = inputEl.value.trim();
    if (raw === '') return null;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : null;
  };

  const bindEvents = () => {
    // Main search submit
    if (el.searchForm) {
      el.searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSearch(el.searchInput ? el.searchInput.value : '', true, true);
      });
    }

    // Live debounced search on typing
    let typeTimer = null;
    if (el.searchInput) {
      el.searchInput.addEventListener('input', () => {
        const val = el.searchInput.value;
        if (el.clearSearchBtn) {
          el.clearSearchBtn.classList.toggle('visible', val.length > 0);
        }
        clearTimeout(typeTimer);
        typeTimer = setTimeout(() => {
          handleSearch(val, false, false);
        }, 220);
      });
    }

    // Optional masthead search form if present
    if (el.mastheadSearchForm && el.mastheadSearchInput) {
      el.mastheadSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSearch(el.mastheadSearchInput.value, true, true);
      });
    }

    // Clear search
    if (el.clearSearchBtn) {
      el.clearSearchBtn.addEventListener('click', () => {
        if (el.searchInput) {
          el.searchInput.value = '';
          el.searchInput.focus();
        }
        el.clearSearchBtn.classList.remove('visible');
        handleSearch('', false, true);
      });
    }

    // Paste Link button
    if (el.pasteLinkBtn) {
      el.pasteLinkBtn.addEventListener('click', async () => {
        try {
          if (!navigator.clipboard || !navigator.clipboard.readText) {
            throw new Error('Clipboard API unavailable');
          }
          const text = await navigator.clipboard.readText();
          if (text && text.trim()) {
            handleSearch(text.trim(), true, true);
          } else {
            if (el.searchInput) el.searchInput.focus();
            showNotice('Clipboard kosong — tempel link produk langsung di kolom pencarian.');
          }
        } catch {
          if (el.searchInput) el.searchInput.focus();
          showNotice('Tekan Ctrl+V di kolom pencarian untuk menempel link marketplace.');
        }
      });
    }

    // Focus search trigger & Ctrl/Cmd+K shortcut
    const focusMainSearch = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        if (el.searchInput) {
          el.searchInput.focus();
          el.searchInput.select();
        }
      }, 150);
    };

    if (el.focusSearchBtn) {
      el.focusSearchBtn.addEventListener('click', focusMainSearch);
    }

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusMainSearch();
      }
    });

    // Quick-search chips
    el.chipBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.marketplace = 'ALL';
        el.mpPills.forEach((p) => p.classList.toggle('active', p.dataset.mp === 'ALL'));
        handleSearch(btn.dataset.query || '', false, true);
      });
    });

    // Marketplace pill filters
    el.mpPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.marketplace = pill.dataset.mp || 'ALL';
        el.mpPills.forEach((p) => p.classList.toggle('active', p === pill));
        loadResults(false, false);
      });
    });

    // Price range filter removed — keep UI simple & focused
    if (el.sortSelect) {
      el.sortSelect.addEventListener('change', () => {
        state.sortBy = el.sortSelect.value || 'cheapest';
        state.items = sortItems(state.items);
        render();
      });
    }

    // View toggle
    el.viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.view === 'table' ? 'table' : 'grid';
        el.viewBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        render();
      });
    });

    // Reset buttons
    if (el.resetFiltersBtn) {
      el.resetFiltersBtn.addEventListener('click', () => resetFilters(false));
    }
    if (el.emptyResetBtn) {
      el.emptyResetBtn.addEventListener('click', () => resetFilters(true));
    }

    // Lookbook category cards
    document.querySelectorAll('.lookbook-card[data-jump-query]').forEach((card) => {
      card.addEventListener('click', () => {
        state.marketplace = 'ALL';
        state.minPrice = null;
        state.maxPrice = null;
        if (el.minPriceInput) el.minPriceInput.value = '';
        if (el.maxPriceInput) el.maxPriceInput.value = '';
        el.mpPills.forEach((p) => p.classList.toggle('active', p.dataset.mp === 'ALL'));
        handleSearch(card.dataset.jumpQuery || '', true, true);
      });
    });

    // Footer marketplace filter shortcuts
    document.querySelectorAll('[data-footer-mp]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const mp = link.dataset.footerMp || 'ALL';
        state.marketplace = mp;
        state.query = '';
        if (el.searchInput) el.searchInput.value = '';
        el.mpPills.forEach((p) => p.classList.toggle('active', p.dataset.mp === mp));
        loadResults(true, true);
      });
    });

    // Mobile drawer
    if (el.mobileMenuBtn && el.mobileNav) {
      el.mobileMenuBtn.addEventListener('click', () => {
        const isOpen = el.mobileNav.classList.toggle('open');
        el.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        el.mobileMenuBtn.innerHTML = isOpen
          ? '<i class="ri-close-line"></i>'
          : '<i class="ri-menu-line"></i>';
      });
      el.mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          el.mobileNav.classList.remove('open');
          el.mobileMenuBtn.setAttribute('aria-expanded', 'false');
          el.mobileMenuBtn.innerHTML = '<i class="ri-menu-line"></i>';
        });
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (el.searchInput) el.searchInput.value = state.query;
    bindEvents();
    loadResults(false, false);
  });
})();
