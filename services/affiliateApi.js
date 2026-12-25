/* ==========================================================================
   Compareo — Affiliate API Service Layer
   Ready to connect with Involve Asia / Accesstrade once API keys are set.
   Uses standardized schema:
   { id, title, marketplace, price, rating, soldCount, location, imageUrl, affiliateUrl }
   ========================================================================== */

(() => {
  'use strict';

  /**
   * Configuration stub.
   * In production, proxy calls through your backend so AFFILIATE_API_SECRET
   * is never exposed to the browser. Read keys from `.env` on the server.
   */
  const API_CONFIG = {
    provider: 'involve_asia', // 'involve_asia' | 'accesstrade'
    baseUrl: '', // e.g. 'https://your-backend.example.com/api/affiliate'
    apiKey: '', // Inject server-side from process.env.AFFILIATE_API_KEY
    publisherId: ''
  };

  // Embedded fallback matching data/products.json for seamless file:// preview
  const MOCK_PRODUCTS = [
    {
      id: 'cmp-ip15-shopee',
      category: 'iPhone 15',
      keywords: ['iphone', 'iphone 15', 'apple', 'hp', 'smartphone', '128gb'],
      title: 'iPhone 15 128GB Garansi Resmi Indonesia — Blue',
      marketplace: 'Shopee',
      price: 12199000,
      rating: 4.9,
      soldCount: 2650,
      location: 'Jakarta Selatan',
      imageUrl: 'https://images.unsplash.com/photo-1695048132832-b41495f12eb4?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://shopee.co.id/search?keyword=iphone%2015%20128gb'
    },
    {
      id: 'cmp-ip15-tokopedia',
      category: 'iPhone 15',
      keywords: ['iphone', 'iphone 15', 'apple', 'hp', 'smartphone', '128gb'],
      title: 'Apple iPhone 15 128GB Garansi Resmi iBox — Black',
      marketplace: 'Tokopedia',
      price: 12499000,
      rating: 4.9,
      soldCount: 1840,
      location: 'Jakarta Pusat',
      imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=iPhone+15+128GB'
    },
    {
      id: 'cmp-ip15-lazada',
      category: 'iPhone 15',
      keywords: ['iphone', 'iphone 15', 'apple', 'hp', 'smartphone', '128gb'],
      title: 'Apple iPhone 15 128GB New Segel Resmi — Black',
      marketplace: 'Lazada',
      price: 12690000,
      rating: 4.8,
      soldCount: 740,
      location: 'Tangerang',
      imageUrl: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=iphone%2015%20128gb'
    },
    {
      id: 'cmp-ip15-blibli',
      category: 'iPhone 15',
      keywords: ['iphone', 'iphone 15', 'apple', 'hp', 'smartphone', '128gb'],
      title: 'Apple iPhone 15 128GB Garansi Resmi — Starlight',
      marketplace: 'Blibli',
      price: 12849000,
      rating: 5.0,
      soldCount: 920,
      location: 'Jakarta Barat',
      imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.blibli.com/cari/iphone%2015%20128gb'
    },
    {
      id: 'cmp-kb-tokopedia',
      category: 'Mechanical Keyboard',
      keywords: ['keyboard', 'mechanical', 'mechanical keyboard', 'keychron', 'k2', 'wireless', 'gaming'],
      title: 'Keychron K2 Pro Hot-Swap RGB Mechanical Keyboard',
      marketplace: 'Tokopedia',
      price: 1329000,
      rating: 4.9,
      soldCount: 2180,
      location: 'Jakarta Utara',
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=keychron+k2+pro'
    },
    {
      id: 'cmp-kb-shopee',
      category: 'Mechanical Keyboard',
      keywords: ['keyboard', 'mechanical', 'mechanical keyboard', 'keychron', 'k2', 'wireless', 'gaming'],
      title: 'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard',
      marketplace: 'Shopee',
      price: 1385000,
      rating: 4.9,
      soldCount: 1420,
      location: 'Bandung',
      imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://shopee.co.id/search?keyword=keychron%20k2%20pro'
    },
    {
      id: 'cmp-kb-blibli',
      category: 'Mechanical Keyboard',
      keywords: ['keyboard', 'mechanical', 'mechanical keyboard', 'keychron', 'k2', 'wireless', 'gaming'],
      title: 'Keychron K2 Pro Aluminum Frame Mechanical Keyboard',
      marketplace: 'Blibli',
      price: 1449000,
      rating: 4.8,
      soldCount: 390,
      location: 'Jakarta Selatan',
      imageUrl: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.blibli.com/cari/keychron%20k2%20pro'
    },
    {
      id: 'cmp-kb-lazada',
      category: 'Mechanical Keyboard',
      keywords: ['keyboard', 'mechanical', 'mechanical keyboard', 'keychron', 'k2', 'wireless', 'gaming'],
      title: 'Keychron K2 Pro Bluetooth Mechanical Keyboard 75%',
      marketplace: 'Lazada',
      price: 1495000,
      rating: 4.7,
      soldCount: 560,
      location: 'Surabaya',
      imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=keychron%20k2%20pro'
    },
    {
      id: 'cmp-af-lazada',
      category: 'Air Fryer',
      keywords: ['air fryer', 'fryer', 'philips', 'dapur', 'masak', 'low watt'],
      title: 'Philips Essential Air Fryer HD9252/90 Digital 4.1L',
      marketplace: 'Lazada',
      price: 1089000,
      rating: 4.8,
      soldCount: 1340,
      location: 'Bekasi',
      imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=philips%20air%20fryer%20hd9252'
    },
    {
      id: 'cmp-af-shopee',
      category: 'Air Fryer',
      keywords: ['air fryer', 'fryer', 'philips', 'dapur', 'masak', 'low watt'],
      title: 'Philips Air Fryer Digital 4.1L Rapid Air HD9252',
      marketplace: 'Shopee',
      price: 1149000,
      rating: 4.9,
      soldCount: 3280,
      location: 'Jakarta Barat',
      imageUrl: 'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://shopee.co.id/search?keyword=philips%20air%20fryer%20hd9252'
    },
    {
      id: 'cmp-af-tokopedia',
      category: 'Air Fryer',
      keywords: ['air fryer', 'fryer', 'philips', 'dapur', 'masak', 'low watt'],
      title: 'Philips Essential Air Fryer 4.1L Garansi Resmi 2 Thn',
      marketplace: 'Tokopedia',
      price: 1199000,
      rating: 4.9,
      soldCount: 1950,
      location: 'Jakarta Pusat',
      imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=philips+air+fryer+hd9252'
    },
    {
      id: 'cmp-af-blibli',
      category: 'Air Fryer',
      keywords: ['air fryer', 'fryer', 'philips', 'dapur', 'masak', 'low watt'],
      title: 'Philips Air Fryer HD9252/90 Official Warranty — Black',
      marketplace: 'Blibli',
      price: 1279000,
      rating: 5.0,
      soldCount: 420,
      location: 'Tangerang',
      imageUrl: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.blibli.com/cari/philips%20air%20fryer%20hd9252'
    },
    {
      id: 'cmp-sk-shopee',
      category: 'Skincare',
      keywords: ['skincare', 'moisturizer', 'skintific', '5x ceramide', 'wajah', 'serum'],
      title: 'Skintific 5X Ceramide Barrier Moisture Gel 30g',
      marketplace: 'Shopee',
      price: 115000,
      rating: 4.9,
      soldCount: 19800,
      location: 'Tangerang',
      imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://shopee.co.id/search?keyword=skintific%205x%20ceramide'
    },
    {
      id: 'cmp-sk-tokopedia',
      category: 'Skincare',
      keywords: ['skincare', 'moisturizer', 'skintific', '5x ceramide', 'wajah', 'serum'],
      title: 'Skintific 5X Ceramide Barrier Moisture Gel 30g BPOM',
      marketplace: 'Tokopedia',
      price: 124500,
      rating: 4.9,
      soldCount: 12400,
      location: 'Jakarta Barat',
      imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=skintific+5x+ceramide'
    },
    {
      id: 'cmp-sk-lazada',
      category: 'Skincare',
      keywords: ['skincare', 'moisturizer', 'skintific', '5x ceramide', 'wajah', 'serum'],
      title: 'Skintific 5X Ceramide Moisturizer Gel Barrier 30g',
      marketplace: 'Lazada',
      price: 129000,
      rating: 4.8,
      soldCount: 4300,
      location: 'Bekasi',
      imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=skintific%205x%20ceramide'
    },
    {
      id: 'cmp-sk-blibli',
      category: 'Skincare',
      keywords: ['skincare', 'moisturizer', 'skintific', '5x ceramide', 'wajah', 'serum'],
      title: 'Skintific 5X Ceramide Barrier Gel 30g Original',
      marketplace: 'Blibli',
      price: 135000,
      rating: 4.9,
      soldCount: 2150,
      location: 'Jakarta Pusat',
      imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.blibli.com/cari/skintific%205x%20ceramide'
    },
    {
      id: 'cmp-sp-tokopedia',
      category: 'Sepatu Lari',
      keywords: ['sepatu', 'sepatu lari', 'running', 'nike', 'pegasus', 'olahraga'],
      title: 'Nike Pegasus 40 Original BNIB — Road Running Shoes',
      marketplace: 'Tokopedia',
      price: 1689000,
      rating: 4.9,
      soldCount: 1120,
      location: 'Jakarta Selatan',
      imageUrl: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=nike+pegasus+40'
    },
    {
      id: 'cmp-sp-lazada',
      category: 'Sepatu Lari',
      keywords: ['sepatu', 'sepatu lari', 'running', 'nike', 'pegasus', 'olahraga'],
      title: "Nike Air Zoom Pegasus 40 Men's Running Shoes",
      marketplace: 'Lazada',
      price: 1749000,
      rating: 4.8,
      soldCount: 640,
      location: 'Surabaya',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=nike%20pegasus%2040'
    },
    {
      id: 'cmp-sp-shopee',
      category: 'Sepatu Lari',
      keywords: ['sepatu', 'sepatu lari', 'running', 'nike', 'pegasus', 'olahraga'],
      title: 'Nike Air Zoom Pegasus 40 Sepatu Lari Pria Original',
      marketplace: 'Shopee',
      price: 1829000,
      rating: 4.9,
      soldCount: 890,
      location: 'Tangerang Selatan',
      imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://shopee.co.id/search?keyword=nike%20pegasus%2040'
    },
    {
      id: 'cmp-sp-blibli',
      category: 'Sepatu Lari',
      keywords: ['sepatu', 'sepatu lari', 'running', 'nike', 'pegasus', 'olahraga'],
      title: 'Nike Pegasus 40 Men Running Shoes Authorized',
      marketplace: 'Blibli',
      price: 1919000,
      rating: 4.8,
      soldCount: 310,
      location: 'Bandung',
      imageUrl: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=640&q=80',
      affiliateUrl: 'https://www.blibli.com/cari/nike%20pegasus%2040'
    },
    {
      id: 'cmp-ms-tokopedia',
      category: 'Mouse Wireless',
      keywords: ['mouse', 'mouse wireless', 'logitech', 'mx master', 'wireless', 'desk setup', 'gaming'],
      title: 'Logitech MX Master 3S Wireless Performance Mouse — Graphite',
      marketplace: 'Tokopedia',
      price: 1449000,
      rating: 4.9,
      soldCount: 3120,
      location: 'Jakarta Utara',
      imageUrl: 'assets/logitech_mouse.jpg',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=logitech+mx+master+3s'
    },
    {
      id: 'cmp-ms-shopee',
      category: 'Mouse Wireless',
      keywords: ['mouse', 'mouse wireless', 'logitech', 'mx master', 'wireless', 'desk setup', 'gaming'],
      title: 'Logitech MX Master 3S Ergonomic Bluetooth Mouse Garansi Resmi',
      marketplace: 'Shopee',
      price: 1495000,
      rating: 4.9,
      soldCount: 2480,
      location: 'Jakarta Barat',
      imageUrl: 'assets/logitech_mouse.jpg',
      affiliateUrl: 'https://shopee.co.id/search?keyword=logitech%20mx%20master%203s'
    },
    {
      id: 'cmp-ms-lazada',
      category: 'Mouse Wireless',
      keywords: ['mouse', 'mouse wireless', 'logitech', 'mx master', 'wireless', 'desk setup', 'gaming'],
      title: 'Logitech MX Master 3S Silent Click 8K DPI Wireless Mouse',
      marketplace: 'Lazada',
      price: 1549000,
      rating: 4.8,
      soldCount: 870,
      location: 'Bekasi',
      imageUrl: 'assets/logitech_mouse.jpg',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=logitech%20mx%20master%203s'
    },
    {
      id: 'cmp-ms-blibli',
      category: 'Mouse Wireless',
      keywords: ['mouse', 'mouse wireless', 'logitech', 'mx master', 'wireless', 'desk setup', 'gaming'],
      title: 'Logitech MX Master 3S Mouse Wireless Original — Pale Gray',
      marketplace: 'Blibli',
      price: 1615000,
      rating: 5.0,
      soldCount: 490,
      location: 'Jakarta Selatan',
      imageUrl: 'assets/logitech_mouse.jpg',
      affiliateUrl: 'https://www.blibli.com/cari/logitech%20mx%20master%203s'
    },
    {
      id: 'cmp-jk-shopee',
      category: 'Jaket Denim',
      keywords: ['jaket', 'jaket denim', 'denim', 'jeans', 'fashion', 'outerwear', 'pria'],
      title: 'Jaket Denim Selvedge Oversized Pria Vintage Wash — Indigo',
      marketplace: 'Shopee',
      price: 329000,
      rating: 4.8,
      soldCount: 4210,
      location: 'Bandung',
      imageUrl: 'assets/denim_jacket.jpg',
      affiliateUrl: 'https://shopee.co.id/search?keyword=jaket%20denim%20oversized'
    },
    {
      id: 'cmp-jk-tokopedia',
      category: 'Jaket Denim',
      keywords: ['jaket', 'jaket denim', 'denim', 'jeans', 'fashion', 'outerwear', 'pria'],
      title: 'Jaket Jeans Trucker Denim Tebal 14oz Unisex — Dark Blue',
      marketplace: 'Tokopedia',
      price: 359000,
      rating: 4.9,
      soldCount: 1950,
      location: 'Jakarta Timur',
      imageUrl: 'assets/denim_jacket.jpg',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=jaket+denim+oversized'
    },
    {
      id: 'cmp-jk-lazada',
      category: 'Jaket Denim',
      keywords: ['jaket', 'jaket denim', 'denim', 'jeans', 'fashion', 'outerwear', 'pria'],
      title: 'Jaket Denim Classic Casual Fit Premium Cotton — Washed',
      marketplace: 'Lazada',
      price: 389000,
      rating: 4.7,
      soldCount: 980,
      location: 'Yogyakarta',
      imageUrl: 'assets/denim_jacket.jpg',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=jaket%20denim%20oversized'
    },
    {
      id: 'cmp-jk-blibli',
      category: 'Jaket Denim',
      keywords: ['jaket', 'jaket denim', 'denim', 'jeans', 'fashion', 'outerwear', 'pria'],
      title: 'Jaket Denim Raw Selvedge Edition Regular Fit — Navy',
      marketplace: 'Blibli',
      price: 429000,
      rating: 4.9,
      soldCount: 420,
      location: 'Surabaya',
      imageUrl: 'assets/denim_jacket.jpg',
      affiliateUrl: 'https://www.blibli.com/cari/jaket%20denim%20oversized'
    },
    {
      id: 'cmp-bl-lazada',
      category: 'Biola Akustik',
      keywords: ['biola', 'violin', 'biola akustik', 'musik', 'alat musik', '4/4'],
      title: 'Biola Akustik 4/4 Solid Spruce Full Set + Hardcase',
      marketplace: 'Lazada',
      price: 789000,
      rating: 4.8,
      soldCount: 620,
      location: 'Jakarta Pusat',
      imageUrl: 'assets/biola.png',
      affiliateUrl: 'https://www.lazada.co.id/catalog/?q=biola%20akustik%204%2F4'
    },
    {
      id: 'cmp-bl-shopee',
      category: 'Biola Akustik',
      keywords: ['biola', 'violin', 'biola akustik', 'musik', 'alat musik', '4/4'],
      title: 'Biola Akustik Pemula & Menengah 4/4 Lengkap Bow & Rosin',
      marketplace: 'Shopee',
      price: 825000,
      rating: 4.9,
      soldCount: 1140,
      location: 'Bandung',
      imageUrl: 'assets/biola.png',
      affiliateUrl: 'https://shopee.co.id/search?keyword=biola%20akustik%204%2F4'
    },
    {
      id: 'cmp-bl-tokopedia',
      category: 'Biola Akustik',
      keywords: ['biola', 'violin', 'biola akustik', 'musik', 'alat musik', '4/4'],
      title: 'Biola Kayu Solid 4/4 Student Concert Edition Matte',
      marketplace: 'Tokopedia',
      price: 869000,
      rating: 4.9,
      soldCount: 780,
      location: 'Semarang',
      imageUrl: 'assets/biola.png',
      affiliateUrl: 'https://www.tokopedia.com/search?st=product&q=biola+akustik+4+4'
    },
    {
      id: 'cmp-bl-blibli',
      category: 'Biola Akustik',
      keywords: ['biola', 'violin', 'biola akustik', 'musik', 'alat musik', '4/4'],
      title: 'Biola Akustik 4/4 Original Garansi Toko Resmi Full Set',
      marketplace: 'Blibli',
      price: 949000,
      rating: 5.0,
      soldCount: 260,
      location: 'Surabaya',
      imageUrl: 'assets/biola.png',
      affiliateUrl: 'https://www.blibli.com/cari/biola%20akustik%204%2F4'
    }
  ];

  let cachedMockProducts = null;

  /**
   * Generates a trackable affiliate link ready for Involve Asia / Accesstrade.
   * Falls back to tagged mock URL when live API keys are not configured.
   * @param {string} originalUrl
   * @param {string} marketplace
   * @returns {string}
   */
  function generateAffiliateLink(originalUrl, marketplace = '') {
    if (!originalUrl) return '#';

    if (API_CONFIG.apiKey && API_CONFIG.baseUrl) {
      const params = new URLSearchParams({
        provider: API_CONFIG.provider,
        publisher_id: API_CONFIG.publisherId,
        marketplace: marketplace.toLowerCase(),
        url: originalUrl
      });
      return `${API_CONFIG.baseUrl}/redirect?${params.toString()}`;
    }

    try {
      const url = new URL(originalUrl);
      url.searchParams.set('utm_source', 'compareo');
      url.searchParams.set('utm_medium', 'price_compare');
      if (marketplace) {
        url.searchParams.set('utm_campaign', marketplace.toLowerCase());
      }
      return url.toString();
    } catch {
      return originalUrl;
    }
  }

  /**
   * Normalizes a product record to the standard Compareo schema.
   */
  function normalizeProduct(raw) {
    return {
      id: raw.id,
      category: raw.category || '',
      keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
      title: raw.title,
      marketplace: raw.marketplace,
      price: Number(raw.price) || 0,
      rating: Number(raw.rating) || 0,
      soldCount: Number(raw.soldCount) || 0,
      location: raw.location || 'Indonesia',
      imageUrl: raw.imageUrl || '',
      affiliateUrl: generateAffiliateLink(raw.affiliateUrl, raw.marketplace)
    };
  }

  async function loadLocalMockProducts() {
    if (cachedMockProducts) return cachedMockProducts;
    try {
      const res = await fetch('data/products.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load local mock JSON');
      const data = await res.json();
      cachedMockProducts = (Array.isArray(data.products) ? data.products : MOCK_PRODUCTS).map(normalizeProduct);
    } catch {
      cachedMockProducts = MOCK_PRODUCTS.map(normalizeProduct);
    }
    return cachedMockProducts;
  }

  /**
   * Fetches and filters products across Shopee, Tokopedia, Lazada, and Blibli.
   * Switches automatically to live Affiliate API when `API_CONFIG.apiKey` is provided.
   * @param {string} query
   * @param {{ marketplace?: string, minPrice?: number|null, maxPrice?: number|null, sortBy?: string }} filters
   * @returns {Promise<Array>}
   */
  async function fetchProducts(query = '', filters = {}) {
    const {
      marketplace = 'ALL',
      minPrice = null,
      maxPrice = null,
      sortBy = 'cheapest'
    } = filters;

    // Live API hook (ready for Involve Asia / Accesstrade backend proxy)
    if (API_CONFIG.apiKey && API_CONFIG.baseUrl) {
      const params = new URLSearchParams({
        q: query,
        marketplace,
        sort: sortBy
      });
      if (minPrice !== null) params.set('min_price', String(minPrice));
      if (maxPrice !== null) params.set('max_price', String(maxPrice));

      const res = await fetch(`${API_CONFIG.baseUrl}/products?${params.toString()}`, {
        headers: { Authorization: `Bearer ${API_CONFIG.apiKey}` }
      });
      if (!res.ok) throw new Error(`Affiliate API error: ${res.status}`);
      const payload = await res.json();
      return (payload.products || []).map(normalizeProduct);
    }

    // Local mock data mode (default when API key is empty)
    const dataset = await loadLocalMockProducts();
    const q = String(query || '').trim().toLowerCase();

    const filtered = dataset.filter((item) => {
      if (marketplace !== 'ALL' && item.marketplace !== marketplace) return false;
      if (minPrice !== null && item.price < minPrice) return false;
      if (maxPrice !== null && item.price > maxPrice) return false;
      if (!q) return true;

      const haystack = [
        item.title,
        item.category,
        item.marketplace,
        item.location,
        ...item.keywords
      ].join(' ').toLowerCase();

      return q.split(/\s+/).every((token) => haystack.includes(token));
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'cheapest':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'expensive':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.soldCount - a.soldCount);
        break;
      case 'sold':
        sorted.sort((a, b) => b.soldCount - a.soldCount);
        break;
      default:
        break;
    }

    return sorted;
  }

  window.CompareoAffiliateAPI = {
    API_CONFIG,
    fetchProducts,
    generateAffiliateLink
  };
})();
