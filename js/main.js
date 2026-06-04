/* ============================================================
   NOVA SHOP — Main JavaScript (static HTML)
   fetch() to backend: products, cart, orders, auth
   Set window.NovaShopAPI = 'http://localhost:5000' if needed.
   ============================================================ */

'use strict';

const API_BASE = (function () {
  if (window.NovaShopAPI != null) return window.NovaShopAPI;
  if (window.location.port === '5000') return '';
  return `${window.location.protocol}//${window.location.hostname}:5000`;
})();
const AUTH_TOKEN_KEY = 'nova_shop_token';
const GUEST_CART_KEY = 'novaCart';

function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function setToken(t) {
  if (t) localStorage.setItem(AUTH_TOKEN_KEY, t);
  else localStorage.removeItem(AUTH_TOKEN_KEY);
}

async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });

  let body = {};
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { message: text || res.statusText };
  }

  if (!res.ok) {
    const err = new Error(body.message || body.error || res.statusText || 'Request failed');
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

function unwrapCart(json) {
  if (json && json.success && json.data && Array.isArray(json.data.cart)) return json.data.cart;
  if (Array.isArray(json && json.cart)) return json.cart;
  return [];
}

function unwrapProducts(json) {
  if (json && json.success && Array.isArray(json.data)) return json.data;
  return [];
}

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

function starsFromRating(r) {
  const n = Math.min(5, Math.max(0, Math.round(Number(r) || 0)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ——— Guest cart (localStorage) ———
function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

async function flushGuestCartToServer() {
  const items = readGuestCart();
  if (!items.length || !getToken()) return;
  for (const line of items) {
    const ref = line.product || line.id;
    if (!ref) continue;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(line.qty || line.quantity) || 1)));
    try {
      await apiFetch('/api/cart/add', {
        method: 'POST',
        body: JSON.stringify({ product: ref, quantity: qty })
      });
    } catch (e) {
      console.warn('Merge guest line failed', e);
    }
  }
  localStorage.removeItem(GUEST_CART_KEY);
}

// ——— Cart (API when logged in, else guest) ———
const Cart = (() => {
  function guestAdd(productRef, name, price, emoji, imageUrl, productSlug) {
    const items = readGuestCart();
    const existing = items.find((i) => String(i.product || i.id) === String(productRef));
    if (existing) {
      existing.qty = Math.min((existing.qty || 1) + 1, 99);
    } else {
      items.push({
        product: String(productRef),
        productId: productSlug || '',
        name,
        price: Number(price),
        emoji: emoji || '📦',
        imageUrl: imageUrl || '',
        qty: 1
      });
    }
    writeGuestCart(items);
    updateCartUI();
    showToast(`✓ "${name}" added to cart`, 'success');
  }

  return {
    async addFromCard(card) {
      const mongoId = card.dataset.productMongoId;
      const slug = card.dataset.productId;
      const name = card.dataset.productName || 'Product';
      const price = parseFloat(card.dataset.productPrice) || 0;
      const emoji = card.dataset.productEmoji || '📦';
      const imageUrl = card.dataset.productImageUrl || '';

      const productRef = mongoId || slug;
      if (!productRef) {
        showToast('Missing product reference', 'error');
        return;
      }

      if (getToken()) {
        try {
          await apiFetch('/api/cart/add', {
            method: 'POST',
            body: JSON.stringify({ product: productRef, quantity: 1 })
          });
          showToast(`✓ "${name}" added to cart`, 'success');
          await updateCartUI();
        } catch (e) {
          showToast(e.message || 'Could not add to cart', 'error');
        }
        return;
      }

      guestAdd(productRef, name, price, emoji, imageUrl, slug);
    },

    async updateQty(productRef, qty) {
      const q = Math.floor(Number(qty));
      if (getToken()) {
        try {
          await apiFetch('/api/cart/update', {
            method: 'PUT',
            body: JSON.stringify({ product: productRef, quantity: q })
          });
          await renderCartPage();
          await updateCartUI();
        } catch (e) {
          showToast(e.message || 'Update failed', 'error');
        }
        return;
      }
      const items = readGuestCart();
      const item = items.find((i) => String(i.product || i.id) === String(productRef));
      if (!item) return;
      if (q < 1) {
        await Cart.remove(productRef);
        return;
      }
      item.qty = Math.min(q, 99);
      writeGuestCart(items);
      await updateCartUI();
      await renderCartPage();
    },

    async remove(productRef) {
      if (getToken()) {
        try {
          await apiFetch(`/api/cart/remove/${encodeURIComponent(productRef)}`, { method: 'DELETE' });
          await renderCartPage();
          await updateCartUI();
        } catch (e) {
          showToast(e.message || 'Remove failed', 'error');
        }
        return;
      }
      const items = readGuestCart().filter((i) => String(i.product || i.id) !== String(productRef));
      writeGuestCart(items);
      await updateCartUI();
      await renderCartPage();
    },

    async clear() {
      if (getToken()) {
        try {
          await apiFetch('/api/cart/clear', { method: 'DELETE' });
        } catch (e) {
          showToast(e.message || 'Clear failed', 'error');
          return;
        }
      } else {
        writeGuestCart([]);
      }
      await updateCartUI();
      await renderCartPage();
    },

    guestGetTotal() {
      return readGuestCart().reduce((s, i) => s + Number(i.price) * (i.qty || 1), 0);
    },

    async getServerTotal() {
      try {
        const data = await apiFetch('/api/cart');
        const cart = unwrapCart(data);
        return cart.reduce((s, i) => s + Number(i.price) * (Number(i.quantity) || 0), 0);
      } catch {
        return 0;
      }
    }
  };
})();

window.Cart = Cart;

async function updateCartUI() {
  const counters = document.querySelectorAll('.cart-count');
  let count = 0;
  if (getToken()) {
    try {
      const data = await apiFetch('/api/cart');
      const cart = unwrapCart(data);
      count = cart.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    } catch {
      count = 0;
    }
  } else {
    count = readGuestCart().reduce((s, i) => s + (i.qty || 1), 0);
  }

  counters.forEach((el) => {
    el.textContent = count;
    if (count > 0) el.classList.remove('hidden');
    else el.classList.add('hidden');
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 300);
  });
}

function showToast(message, type = 'default') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  const handler = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', handler, { passive: true });
  handler();

  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }
}

function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((a) => {
    const href = a.getAttribute('href');
    a.classList.toggle('active', href === path || (path === '' && href === 'index.html'));
  });
}

const Wishlist = (() => {
  let items = new Set(JSON.parse(localStorage.getItem('novaWishlist') || '[]'));
  const save = () => localStorage.setItem('novaWishlist', JSON.stringify([...items]));
  const toggle = (id) => {
    if (items.has(id)) {
      items.delete(id);
      showToast('💔 Removed from wishlist');
    } else {
      items.add(id);
      showToast('❤️ Added to wishlist');
    }
    save();
    return items.has(id);
  };
  const has = (id) => items.has(id);
  return { toggle, has };
})();

function buildProductCardElement(p) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.setAttribute('role', 'listitem');
  article.dataset.productMongoId = String(p._id);
  article.dataset.productId = p.productId || '';
  article.dataset.productName = p.name || '';
  article.dataset.productPrice = String(Number(p.price) || 0);
  article.dataset.productEmoji = p.emoji || '📦';
  article.dataset.productImageUrl = p.imageUrl || '';
  article.dataset.productCategory = p.category || '';
  article.dataset.productRating = String(p.rating || 0);

  const badgeHtml =
    p.badge && ['new', 'bestseller', 'sale'].includes(p.badge)
      ? `<span class="product-badge ${p.badge === 'sale' ? 'sale' : p.badge === 'new' ? 'new' : ''}">${escapeHtml(capitalize(p.badge))}</span>`
      : '';

  const orig = p.originalPrice != null && Number(p.originalPrice) > Number(p.price);
  const priceBlock = orig
    ? `<div class="product-price">
         <span class="price-current">£${Number(p.price).toFixed(2)}</span>
         <span class="price-original">£${Number(p.originalPrice).toFixed(2)}</span>
       </div>`
    : `<div class="product-price"><span class="price-current">£${Number(p.price).toFixed(2)}</span></div>`;

  const imgInner = p.imageUrl
    ? `<img src="${escapeAttr(p.imageUrl)}" alt="${escapeAttr(p.name)}" class="cart-item-img__photo" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" loading="lazy" />`
    : escapeHtml(p.emoji || '📦');

  article.innerHTML = `
    ${badgeHtml}
    <button type="button" class="product-wishlist" aria-label="Add to wishlist">🤍</button>
    <div class="product-image">${imgInner}
      <button type="button" class="product-quick-add" data-add-to-cart>+ Add to Cart</button>
    </div>
    <div class="product-info">
      <div class="product-category">${escapeHtml(capitalize(p.category || ''))}</div>
      <div class="product-name">${escapeHtml(p.name || '')}</div>
      <div class="product-rating"><span class="stars">${starsFromRating(p.rating)}</span><span class="rating-count">(${Number(p.ratingCount) || 0})</span></div>
      ${priceBlock}
      <div class="product-actions">
        <button type="button" class="btn btn-primary btn-sm" style="flex:1" data-add-to-cart>Add to Cart</button>
      </div>
    </div>`;

  return article;
}

async function loadProductsGrid(opts = {}) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const ph = document.getElementById('productsPlaceholder');
  const params = new URLSearchParams();
  const urlCat = new URLSearchParams(window.location.search).get('cat');
  const category = opts.category != null ? opts.category : urlCat;
  if (category && category !== 'all') params.set('category', category);
  if (opts.sort) params.set('sort', opts.sort);
  const qs = params.toString();
  const path = `/api/products${qs ? `?${qs}` : ''}`;

  if (ph) {
    ph.style.display = '';
    ph.textContent = 'Loading products…';
  }

  try {
    const json = await apiFetch(path);
    const products = unwrapProducts(json);
    grid.querySelectorAll('.product-card').forEach((n) => n.remove());
    if (ph) ph.style.display = 'none';

    if (!products.length) {
      if (ph) {
        ph.style.display = '';
        ph.textContent = 'No products found.';
      }
      const counter = document.querySelector('.results-count');
      if (counter) counter.textContent = 'Showing 0 products';
      return;
    }

    products.forEach((p) => grid.appendChild(buildProductCardElement(p)));
    initProductCards();

    const counter = document.querySelector('.results-count');
    if (counter) counter.textContent = `Showing ${products.length} products`;

    const chips = document.querySelectorAll('.category-chip');
    chips.forEach((c) => {
      const ac = (c.dataset.category || 'all') === (category || 'all');
      c.classList.toggle('active', ac);
    });
  } catch (e) {
    if (ph) {
      ph.style.display = '';
      ph.textContent =
        'Could not load products. Start the API (' +
        API_BASE +
        ') and open this page from a web server (not file://).';
    }
    showToast(e.message || 'Products failed to load', 'error');
  }
}

function initProductCards() {
  document.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
    if (btn.dataset.apiBound === '1') return;
    btn.dataset.apiBound = '1';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('[data-product-mongo-id],[data-product-id]');
      if (!card) return;
      void Cart.addFromCard(card);
    });
  });

  document.querySelectorAll('.product-wishlist').forEach((btn) => {
    if (btn.dataset.wlBound === '1') return;
    const card = btn.closest('[data-product-id]');
    if (!card) return;
    btn.dataset.wlBound = '1';
    const id = card.dataset.productId || card.dataset.productMongoId;
    if (Wishlist.has(id)) btn.classList.add('active');
    btn.addEventListener('click', () => {
      const isActive = Wishlist.toggle(id);
      btn.classList.toggle('active', isActive);
    });
  });
}

function initCategoryFilter() {
  const chips = document.querySelectorAll('.category-chip');
  if (!chips.length) return;

  const onProductsPage = Boolean(document.getElementById('productsGrid'));
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const category = chip.dataset.category;
      if (onProductsPage) {
        void loadProductsGrid({ category });
      } else {
        filterProducts(category);
      }
    });
  });
}

function filterProducts(category) {
  document.querySelectorAll('[data-product-category]').forEach((card) => {
    const match = category === 'all' || card.dataset.productCategory === category;
    card.style.display = match ? '' : 'none';
    if (match) {
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = '';
    }
  });
  const visible = [...document.querySelectorAll('[data-product-category]')].filter(
    (c) => c.style.display !== 'none'
  ).length;
  const counter = document.querySelector('.results-count');
  if (counter) counter.textContent = `Showing ${visible} products`;
}

function initSortSelect() {
  const sortSelect = document.querySelector('.sort-select');
  if (!sortSelect) return;
  sortSelect.addEventListener('change', () => {
    if (document.getElementById('productsGrid')) {
      const chip = document.querySelector('.category-chip.active');
      void loadProductsGrid({
        sort: sortSelect.value,
        category: chip ? chip.dataset.category : undefined
      });
      return;
    }
    const grid = document.querySelector('.products-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll('[data-product-id]')];
    const val = sortSelect.value;
    cards.sort((a, b) => {
      const pa = parseFloat(a.dataset.productPrice);
      const pb = parseFloat(b.dataset.productPrice);
      if (val === 'price-asc') return pa - pb;
      if (val === 'price-desc') return pb - pa;
      if (val === 'name') return (a.dataset.productName || '').localeCompare(b.dataset.productName || '');
      return 0;
    });
    cards.forEach((c) => grid.appendChild(c));
  });
}

function initRangeSlider() {
  const slider = document.getElementById('priceRange');
  const display = document.getElementById('priceDisplay');
  if (!slider || !display) return;
  slider.addEventListener('input', () => {
    display.textContent = `£0 — £${slider.value}`;
    filterByPrice(parseFloat(slider.value));
  });
}

function filterByPrice(max) {
  document.querySelectorAll('.product-card[data-product-price]').forEach((card) => {
    const price = parseFloat(card.dataset.productPrice);
    card.style.display = price <= max ? '' : 'none';
  });
}

function initColorSwatches() {
  document.querySelectorAll('.color-swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const group = swatch.closest('.filter-color-swatches');
      if (group) group.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('active'));
      swatch.classList.toggle('active');
    });
  });
}

function initPromoCopy() {
  const btn = document.querySelector('.copy-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const code = document.querySelector('.promo-code span')?.textContent;
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    btn.textContent = '✓ Copied!';
    showToast(`🎁 Code "${code}" copied to clipboard!`, 'success');
    setTimeout(() => {
      btn.textContent = 'Copy';
    }, 2000);
  });
}

function calculateShipping(subtotal, deliveryOption) {
  if (subtotal >= 50) return 0;
  switch (deliveryOption) {
    case 'express':
      return 5.99;
    case 'nextday':
      return 9.99;
    default:
      return 4.99;
  }
}

function updateSummary(subtotal, shipping, discount = 0) {
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set('summarySubtotal', `£${subtotal.toFixed(2)}`);
  set('summaryShipping', shipping === 0 ? '🎉 Free' : `£${shipping.toFixed(2)}`);
  set('summaryDiscount', discount > 0 ? `-£${discount.toFixed(2)}` : '—');
  set('summaryTotal', `£${Math.max(0, subtotal + shipping - discount).toFixed(2)}`);
  const ship = document.getElementById('shippingNote');
  if (ship) {
    if (shipping === 0) ship.textContent = subtotal >= 50 ? '✓ Free shipping applied!' : '';
    else ship.textContent = `Add £${Math.max(0, 50 - subtotal).toFixed(2)} more for free shipping`;
  }
}

async function renderCartPage() {
  const container = document.getElementById('cartItemsContainer');
  if (!container) return;

  const discount = parseFloat(document.querySelector('.discount-row')?.dataset.discount || '0') || 0;
  const deliveryOption = document.querySelector('input[name="delivery"]:checked')?.value || 'standard';

  if (getToken()) {
    try {
      const data = await apiFetch('/api/cart');
      const cart = unwrapCart(data);

      if (!cart.length) {
        container.innerHTML = `
      <div class="empty-cart animate-in">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:1.5rem">Looks like you haven't added anything yet</p>
        <a href="products.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
        updateSummary(0, calculateShipping(0, deliveryOption), discount);
        return;
      }

      container.innerHTML = cart
        .map((item, idx) => {
          const ref = escapeAttr(String(item.product));
          const qty = Number(item.quantity) || 0;
          const name = escapeHtml(item.name || '');
          const price = Number(item.price) || 0;
          const lineTotal = (price * qty).toFixed(2);
          const img =
            item.imageUrl && String(item.imageUrl).trim()
              ? `<img src="${escapeAttr(item.imageUrl)}" alt="" class="cart-item-img__photo" loading="lazy" />`
              : escapeHtml(item.emoji || '📦');
          return `
    <div class="cart-item" style="animation-delay:${idx * 0.08}s">
      <div class="cart-item-img">${img}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${name}</div>
        <div class="qty-control">
          <button type="button" class="qty-btn" data-cart-dec="${ref}">−</button>
          <span class="qty-display">${qty}</span>
          <button type="button" class="qty-btn" data-cart-inc="${ref}">+</button>
        </div>
      </div>
      <div class="cart-item-price">
        <div class="cart-item-total">£${lineTotal}</div>
        <div style="font-size:0.78rem;color:var(--gray);margin-top:0.2rem">£${price.toFixed(2)} each</div>
        <button type="button" class="cart-item-remove" data-cart-remove="${ref}">✕ Remove</button>
      </div>
    </div>`;
        })
        .join('');

      container.querySelectorAll('[data-cart-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ref = btn.getAttribute('data-cart-dec');
          const row = cart.find((c) => String(c.product) === ref);
          const q = (Number(row?.quantity) || 1) - 1;
          void Cart.updateQty(ref, q);
        });
      });
      container.querySelectorAll('[data-cart-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ref = btn.getAttribute('data-cart-inc');
          const row = cart.find((c) => String(c.product) === ref);
          const q = (Number(row?.quantity) || 1) + 1;
          void Cart.updateQty(ref, q);
        });
      });
      container.querySelectorAll('[data-cart-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          void Cart.remove(btn.getAttribute('data-cart-remove'));
        });
      });

      const subtotal = cart.reduce((s, i) => s + Number(i.price) * (Number(i.quantity) || 0), 0);
      const shipping = calculateShipping(subtotal, deliveryOption);
      updateSummary(subtotal, shipping, discount);
    } catch (e) {
      container.innerHTML = `<p class="products-placeholder">${escapeHtml(e.message)}</p>`;
    }
    return;
  }

  const items = readGuestCart();
  if (!items.length) {
    container.innerHTML = `
      <div class="empty-cart animate-in">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:1.5rem">Looks like you haven't added anything yet</p>
        <a href="products.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
    updateSummary(0, calculateShipping(0, deliveryOption), discount);
    return;
  }

  container.innerHTML = items
    .map((item, idx) => {
      const ref = escapeAttr(String(item.product || item.id));
      const qty = item.qty || 1;
      const name = escapeHtml(item.name || '');
      const price = Number(item.price) || 0;
      const img =
        item.imageUrl && String(item.imageUrl).trim()
          ? `<img src="${escapeAttr(item.imageUrl)}" alt="" class="cart-item-img__photo" loading="lazy" />`
          : escapeHtml(item.emoji || '📦');
      return `
    <div class="cart-item" style="animation-delay:${idx * 0.08}s">
      <div class="cart-item-img">${img}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${name}</div>
        <div class="qty-control">
          <button type="button" class="qty-btn" onclick="Cart.updateQty('${ref}', ${qty - 1})">−</button>
          <span class="qty-display">${qty}</span>
          <button type="button" class="qty-btn" onclick="Cart.updateQty('${ref}', ${qty + 1})">+</button>
        </div>
      </div>
      <div class="cart-item-price">
        <div class="cart-item-total">£${(price * qty).toFixed(2)}</div>
        <div style="font-size:0.78rem;color:var(--gray);margin-top:0.2rem">£${price.toFixed(2)} each</div>
        <button type="button" class="cart-item-remove" onclick="Cart.remove('${ref}')">✕ Remove</button>
      </div>
    </div>`;
    })
    .join('');

  const subtotal = Cart.guestGetTotal();
  const shipping = calculateShipping(subtotal, deliveryOption);
  updateSummary(subtotal, shipping, discount);
}

function initCouponCode() {
  const btn = document.getElementById('applyCoupon');
  const input = document.getElementById('couponInput');
  if (!btn || !input) return;

  const CODES = { NOVA10: 10, SAVE20: 20, STUDENT15: 15 };

  btn.addEventListener('click', () => {
    const code = input.value.trim().toUpperCase();
    if (!code) {
      showToast('⚠️ Enter a coupon code', 'error');
      return;
    }
    if (CODES[code]) {
      const discount = CODES[code];
      showToast(`🎉 Coupon applied! £${discount} off`, 'success');
      const row = document.querySelector('.discount-row');
      if (row) row.dataset.discount = String(discount);
      void renderCartPage();
      btn.textContent = '✓ Applied';
      btn.disabled = true;
    } else {
      showToast('❌ Invalid coupon code', 'error');
      input.classList.add('error-shake');
      setTimeout(() => input.classList.remove('error-shake'), 500);
    }
  });
}

function initDeliveryRadios() {
  document.querySelectorAll('input[name="delivery"]').forEach((r) => {
    r.addEventListener('change', () => void renderCartPage());
  });
}

function initCheckout() {
  const btn = document.getElementById('checkoutBtn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    if (!getToken()) {
      showToast('Please sign in to place an order', 'error');
      window.location.href = 'login.html';
      return;
    }

    const cartRes = await apiFetch('/api/cart').catch(() => ({
      success: true,
      data: { cart: [] }
    }));
    const cart = unwrapCart(cartRes);
    if (!cart.length) {
      showToast('🛒 Your cart is empty', 'error');
      return;
    }

    const deliveryOption = document.querySelector('input[name="delivery"]:checked')?.value || 'standard';
    const discount = parseFloat(document.querySelector('.discount-row')?.dataset.discount || '0') || 0;
    const couponInput = document.getElementById('couponInput');
    const couponCode = discount > 0 && couponInput ? couponInput.value.trim() : null;

    btn.textContent = '⏳ Processing...';
    btn.disabled = true;

    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ deliveryOption, couponCode })
      });
      if (res.success && res.data && res.data.order) {
        showToast('🎉 Order placed successfully! Thank you!', 'success');
        await renderCartPage();
        await updateCartUI();
        window.location.href = 'index.html';
      } else {
        showToast(res.message || 'Order failed', 'error');
      }
    } catch (e) {
      showToast(e.message || 'Failed to place order', 'error');
    } finally {
      btn.textContent = 'Proceed to Checkout →';
      btn.disabled = false;
    }
  });
}

async function loadCartRecommendations() {
  const el = document.getElementById('cartRecommendations');
  if (!el) return;
  try {
    const json = await apiFetch('/api/products?sort=featured');
    const products = unwrapProducts(json).slice(0, 3);
    el.innerHTML = '';
    products.forEach((p) => {
      const mini = buildProductCardElement(p);
      mini.style.animationDelay = '0.1s';
      if (mini.querySelector('.product-image')) mini.querySelector('.product-image').style.aspectRatio = '1';
      const info = mini.querySelector('.product-info');
      if (info) info.style.padding = '0.75rem';
      el.appendChild(mini);
    });
    initProductCards();
  } catch {
    el.innerHTML = '';
  }
}

const Validator = {
  rules: {
    required: (val) => val.trim() !== '' || 'This field is required',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email address',
    minLength: (min) => (val) => val.length >= min || `Minimum ${min} characters required`,
    phone: (val) =>
      /^[+]?[0-9\s\-()]{10,18}$/.test(val.replace(/\s/g, '')) || 'Enter a valid phone number',
    password: (val) =>
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(val) ||
      'Password needs 8+ chars, uppercase, lowercase & number',
    match:
      (otherId) => (val) =>
        val === document.getElementById(otherId)?.value || 'Passwords do not match'
  },

  validate(input, rules) {
    for (const rule of rules) {
      const result = rule(input.value);
      if (result !== true) return result;
    }
    return true;
  },

  showError(input, message) {
    input.classList.add('error');
    input.classList.remove('success');
    let errorEl = input.parentElement.querySelector('.form-error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'form-error';
      input.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
  },

  showSuccess(input) {
    input.classList.remove('error');
    input.classList.add('success');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) errorEl.remove();
  }
};

function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const fields = {
    email: { rules: [Validator.rules.required, Validator.rules.email] },
    password: { rules: [Validator.rules.required, Validator.rules.minLength(6)] }
  };

  function validateField(id) {
    const input = document.getElementById(id);
    if (!input) return true;
    const result = Validator.validate(input, fields[id].rules);
    if (result === true) {
      Validator.showSuccess(input);
      return true;
    }
    Validator.showError(input, result);
    return false;
  }

  Object.keys(fields).forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(fields).forEach((id) => {
      if (!validateField(id)) valid = false;
    });
    if (!valid) return;

    const btn = form.querySelector('[type="submit"]');
    btn.textContent = '⏳ Signing in...';
    btn.disabled = true;

    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value
        })
      });
      if (res.token) {
        setToken(res.token);
        await flushGuestCartToServer();
        showToast('✓ Welcome back to Nova Shop!', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 600);
      } else {
        showToast(res.message || 'Login failed', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      btn.textContent = 'Sign In →';
      btn.disabled = false;
    }
  });
}

function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const fields = {
    firstName: { rules: [Validator.rules.required, Validator.rules.minLength(2)] },
    lastName: { rules: [Validator.rules.required, Validator.rules.minLength(2)] },
    regEmail: { rules: [Validator.rules.required, Validator.rules.email] },
    phone: { rules: [Validator.rules.required, Validator.rules.phone] },
    regPassword: { rules: [Validator.rules.required, Validator.rules.password] },
    regConfirmPassword: { rules: [Validator.rules.required, Validator.rules.match('regPassword')] }
  };

  function validateField(id) {
    const input = document.getElementById(id);
    if (!input) return true;
    const result = Validator.validate(input, fields[id].rules);
    if (result === true) {
      Validator.showSuccess(input);
      return true;
    }
    Validator.showError(input, result);
    return false;
  }

  const regPassword = document.getElementById('regPassword');
  if (regPassword) {
    regPassword.addEventListener('input', () => {
      const score = getPasswordStrength(regPassword.value);
      updateStrengthBar(score);
    });
  }

  Object.keys(fields).forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  const termsCheck = document.getElementById('termsAccepted');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(fields).forEach((id) => {
      if (!validateField(id)) valid = false;
    });

    if (termsCheck && !termsCheck.checked) {
      showToast('⚠️ Please accept the Terms & Conditions', 'error');
      valid = false;
    }

    if (!valid) return;
    const btn = form.querySelector('[type="submit"]');
    btn.textContent = '⏳ Creating account...';
    btn.disabled = true;

    try {
      const dob = document.getElementById('dob')?.value;
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          firstName: document.getElementById('firstName').value.trim(),
          lastName: document.getElementById('lastName').value.trim(),
          email: document.getElementById('regEmail').value.trim().toLowerCase(),
          password: document.getElementById('regPassword').value,
          phone: document.getElementById('phone').value.trim(),
          dateOfBirth: dob || null,
          referral: document.getElementById('referral')?.value || null,
          marketing: document.getElementById('marketing')?.checked || false
        })
      });
      if (res.token) {
        setToken(res.token);
        await flushGuestCartToServer();
        showToast('🎉 Account created! Welcome to Nova Shop!', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 800);
      } else {
        showToast(res.message || 'Registration failed', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      btn.textContent = 'Create My Account →';
      btn.disabled = false;
    }
  });
}

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

function updateStrengthBar(score) {
  const fill = document.querySelector('.strength-fill');
  const text = document.querySelector('.strength-text');
  if (!fill || !text) return;
  const levels = [
    { width: '0%', color: 'transparent', label: '' },
    { width: '20%', color: '#ef4444', label: 'Very weak' },
    { width: '40%', color: '#f97316', label: 'Weak' },
    { width: '60%', color: '#eab308', label: 'Fair' },
    { width: '80%', color: '#22c55e', label: 'Strong' },
    { width: '100%', color: '#16a34a', label: '🔒 Very strong' }
  ];
  const level = levels[Math.min(score, 5)];
  fill.style.width = level.width;
  fill.style.background = level.color;
  text.textContent = level.label;
}

function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  });
}

function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (!input?.value || !/\S+@\S+\.\S+/.test(input.value)) {
      showToast('⚠️ Enter a valid email address', 'error');
      return;
    }
    showToast("🎉 You're subscribed! Check your inbox.", 'success');
    input.value = '';
  });
}

function initViewToggle() {
  const btns = document.querySelectorAll('.view-btn');
  const grid = document.querySelector('.products-grid');
  if (!btns.length || !grid) return;
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const isGrid = btn.dataset.view === 'grid';
      grid.style.gridTemplateColumns = isGrid ? '' : '1fr';
    });
  });
}

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document
    .querySelectorAll('.product-card:not(.animate-in), .section-header:not(.animate-in)')
    .forEach((el) => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  void updateCartUI();
  initNavbar();
  setActiveNavLink();
  initProductCards();
  initCategoryFilter();
  initSortSelect();
  initRangeSlider();
  initColorSwatches();
  initPromoCopy();
  void renderCartPage();
  initCouponCode();
  initDeliveryRadios();
  initCheckout();
  initLoginForm();
  initRegisterForm();
  initPasswordToggles();
  initNewsletter();
  initViewToggle();
  initScrollAnimations();

  if (document.getElementById('productsGrid')) {
    void loadProductsGrid();
  }
  if (document.getElementById('cartRecommendations')) {
    void loadCartRecommendations();
  }
});
