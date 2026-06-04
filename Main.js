/* ============================================================
   NOVA SHOP — Main JavaScript
   Cart Management, Form Validation, UI Interactions
   ============================================================ */

'use strict';

// ——— Cart State ———
const Cart = (() => {
  let items = JSON.parse(localStorage.getItem('novaCart') || '[]');

  const save = () => localStorage.setItem('novaCart', JSON.stringify(items));

  const getCount = () => items.reduce((sum, i) => sum + i.qty, 0);
  const getTotal = () => items.reduce((sum, i) => sum + (i.price * i.qty), 0);

  const add = (id, name, price, emoji, variant = '') => {
    const existing = items.find(i => i.id === id && i.variant === variant);
    if (existing) {
      existing.qty = Math.min(existing.qty + 1, 99);
    } else {
      items.push({ id, name, price, emoji, variant, qty: 1 });
    }
    save();
    updateCartUI();
    showToast(`✓ "${name}" added to cart`, 'success');
  };

  const remove = (id, variant = '') => {
    items = items.filter(i => !(i.id === id && i.variant === variant));
    save();
    updateCartUI();
    renderCartPage();
  };

  const updateQty = (id, qty, variant = '') => {
    const item = items.find(i => i.id === id && i.variant === variant);
    if (!item) return;
    if (qty < 1) { remove(id, variant); return; }
    item.qty = Math.min(qty, 99);
    save();
    updateCartUI();
    renderCartPage();
  };

  const clear = () => { items = []; save(); updateCartUI(); renderCartPage(); };

  return { items: () => items, getCount, getTotal, add, remove, updateQty, clear };
})();

// ——— UI Update ———
function updateCartUI() {
  const counters = document.querySelectorAll('.cart-count');
  const count = Cart.getCount();
  counters.forEach(el => {
    el.textContent = count;
    if (count > 0) el.classList.remove('hidden');
    else el.classList.add('hidden');
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 300);
  });
}

// ——— Toast Notifications ———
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

// ——— Navbar scroll effect ———
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  const handler = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', handler, { passive: true });
  handler();

  // Hamburger
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }
}

// ——— Active nav link ———
function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    a.classList.toggle('active', href === path || (path === '' && href === 'index.html'));
  });
}

// ——— Wishlist ———
const Wishlist = (() => {
  let items = new Set(JSON.parse(localStorage.getItem('novaWishlist') || '[]'));
  const save = () => localStorage.setItem('novaWishlist', JSON.stringify([...items]));
  const toggle = (id) => {
    if (items.has(id)) { items.delete(id); showToast('💔 Removed from wishlist'); }
    else { items.add(id); showToast('❤️ Added to wishlist'); }
    save();
    return items.has(id);
  };
  const has = (id) => items.has(id);
  return { toggle, has };
})();

// ——— Product Quick Add ———
function initProductCards() {
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const card = btn.closest('[data-product-id]');
      if (!card) return;
      Cart.add(
        card.dataset.productId,
        card.dataset.productName,
        parseFloat(card.dataset.productPrice),
        card.dataset.productEmoji || '📦'
      );
    });
  });

  document.querySelectorAll('.product-wishlist').forEach(btn => {
    const card = btn.closest('[data-product-id]');
    if (!card) return;
    const id = card.dataset.productId;
    if (Wishlist.has(id)) btn.classList.add('active');
    btn.addEventListener('click', () => {
      const isActive = Wishlist.toggle(id);
      btn.classList.toggle('active', isActive);
    });
  });
}

// ——— Category Filter ———
function initCategoryFilter() {
  const chips = document.querySelectorAll('.category-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const category = chip.dataset.category;
      filterProducts(category);
    });
  });
}

function filterProducts(category) {
  document.querySelectorAll('[data-product-category]').forEach(card => {
    const match = category === 'all' || card.dataset.productCategory === category;
    card.style.display = match ? '' : 'none';
    if (match) { card.style.animation = 'none'; card.offsetHeight; card.style.animation = ''; }
  });
  const visible = document.querySelectorAll('[data-product-category]:not([style*="none"])').length;
  const counter = document.querySelector('.results-count');
  if (counter) counter.textContent = `Showing ${visible} products`;
}

// ——— Sort Products ———
function initSortSelect() {
  const sortSelect = document.querySelector('.sort-select');
  if (!sortSelect) return;
  sortSelect.addEventListener('change', () => {
    const grid = document.querySelector('.products-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll('[data-product-id]')];
    const val = sortSelect.value;
    cards.sort((a, b) => {
      const pa = parseFloat(a.dataset.productPrice);
      const pb = parseFloat(b.dataset.productPrice);
      if (val === 'price-asc') return pa - pb;
      if (val === 'price-desc') return pb - pa;
      if (val === 'name') return a.dataset.productName.localeCompare(b.dataset.productName);
      return 0;
    });
    cards.forEach(c => grid.appendChild(c));
  });
}

// ——— Price Range Slider ———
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
  document.querySelectorAll('[data-product-price]').forEach(card => {
    const price = parseFloat(card.dataset.productPrice);
    card.style.display = price <= max ? '' : 'none';
  });
}

// ——— Color Swatches ———
function initColorSwatches() {
  document.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const group = swatch.closest('.filter-color-swatches');
      if (group) group.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.toggle('active');
    });
  });
}

// ——— Promo Code Copy ———
function initPromoCopy() {
  const btn = document.querySelector('.copy-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const code = document.querySelector('.promo-code span')?.textContent;
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    btn.textContent = '✓ Copied!';
    showToast(`🎁 Code "${code}" copied to clipboard!`, 'success');
    setTimeout(() => btn.textContent = 'Copy', 2000);
  });
}

// ——— Cart Page Rendering ———
function renderCartPage() {
  const container = document.getElementById('cartItemsContainer');
  if (!container) return;

  const items = Cart.items();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-cart animate-in">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p style="margin-bottom:1.5rem">Looks like you haven't added anything yet</p>
        <a href="products.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
    updateSummary(0, 0);
    return;
  }

  container.innerHTML = items.map((item, idx) => `
    <div class="cart-item" style="animation-delay:${idx * 0.08}s">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(item.name)}</div>
        <div class="cart-item-variant">${item.variant || 'Standard'}</div>
        <div class="qty-control">
          <button class="qty-btn" onclick="Cart.updateQty('${item.id}', ${item.qty - 1}, '${item.variant}')">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="Cart.updateQty('${item.id}', ${item.qty + 1}, '${item.variant}')">+</button>
        </div>
      </div>
      <div class="cart-item-price">
        <div class="cart-item-total">£${(item.price * item.qty).toFixed(2)}</div>
        <div style="font-size:0.78rem;color:var(--gray);margin-top:0.2rem">£${item.price.toFixed(2)} each</div>
        <button class="cart-item-remove" onclick="Cart.remove('${item.id}', '${item.variant}')">✕ Remove</button>
      </div>
    </div>`).join('');

  const subtotal = Cart.getTotal();
  const shipping = subtotal > 50 ? 0 : 4.99;
  const discount = document.querySelector('.discount-row')?.dataset.discount || 0;
  updateSummary(subtotal, shipping, parseFloat(discount));
}

function updateSummary(subtotal, shipping, discount = 0) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('summarySubtotal', `£${subtotal.toFixed(2)}`);
  set('summaryShipping', shipping === 0 ? '🎉 Free' : `£${shipping.toFixed(2)}`);
  set('summaryDiscount', discount > 0 ? `-£${discount.toFixed(2)}` : '—');
  set('summaryTotal', `£${Math.max(0, subtotal + shipping - discount).toFixed(2)}`);
  const ship = document.getElementById('shippingNote');
  if (ship) {
    if (shipping === 0) ship.textContent = '✓ Free shipping applied!';
    else ship.textContent = `Add £${(50 - subtotal).toFixed(2)} more for free shipping`;
  }
}

// ——— Coupon Code ———
function initCouponCode() {
  const btn = document.getElementById('applyCoupon');
  const input = document.getElementById('couponInput');
  if (!btn || !input) return;

  const CODES = { 'NOVA10': 10, 'SAVE20': 20, 'STUDENT15': 15 };

  btn.addEventListener('click', () => {
    const code = input.value.trim().toUpperCase();
    if (!code) { showToast('⚠️ Enter a coupon code', 'error'); return; }
    if (CODES[code]) {
      const discount = CODES[code];
      showToast(`🎉 Coupon applied! £${discount} off`, 'success');
      const row = document.querySelector('.discount-row');
      if (row) row.dataset.discount = discount;
      renderCartPage();
      btn.textContent = '✓ Applied';
      btn.disabled = true;
    } else {
      showToast('❌ Invalid coupon code', 'error');
      input.classList.add('error-shake');
      setTimeout(() => input.classList.remove('error-shake'), 500);
    }
  });
}

// ——— Checkout Button ———
function initCheckout() {
  const btn = document.getElementById('checkoutBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (Cart.getCount() === 0) { showToast('🛒 Your cart is empty', 'error'); return; }
    btn.textContent = '⏳ Processing...';
    btn.disabled = true;
    setTimeout(() => {
      Cart.clear();
      showToast('🎉 Order placed successfully! Thank you!', 'success');
      btn.textContent = '✓ Order Placed!';
      renderCartPage();
    }, 2000);
  });
}

// ——— Form Validation ———
const Validator = {
  rules: {
    required: (val) => val.trim() !== '' || 'This field is required',
    email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || 'Enter a valid email address',
    minLength: (min) => (val) => val.length >= min || `Minimum ${min} characters required`,
    maxLength: (max) => (val) => val.length <= max || `Maximum ${max} characters allowed`,
    phone: (val) => /^[\+]?[0-9\s\-\(\)]{10,15}$/.test(val.replace(/\s/g,'')) || 'Enter a valid phone number',
    password: (val) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(val) || 'Password needs 8+ chars, uppercase, lowercase & number',
    match: (otherId) => (val) => val === document.getElementById(otherId)?.value || 'Passwords do not match',
    postcode: (val) => /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(val) || 'Enter a valid UK postcode',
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
    if (!errorEl) { errorEl = document.createElement('div'); errorEl.className = 'form-error'; input.parentElement.appendChild(errorEl); }
    errorEl.textContent = message;
  },

  showSuccess(input) {
    input.classList.remove('error');
    input.classList.add('success');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) errorEl.remove();
  },

  clearState(input) {
    input.classList.remove('error', 'success');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) errorEl.remove();
  }
};

// ——— Login Form ———
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  const fields = {
    email: { rules: [Validator.rules.required, Validator.rules.email] },
    password: { rules: [Validator.rules.required, Validator.rules.minLength(6)] }
  };

  Object.keys(fields).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id, fields));
    input.addEventListener('input', () => { if (input.classList.contains('error')) validateField(id, fields); });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    Object.keys(fields).forEach(id => { if (!validateField(id, fields)) valid = false; });
    if (!valid) return;

    const btn = form.querySelector('[type="submit"]');
    btn.textContent = '⏳ Signing in...';
    btn.disabled = true;

    setTimeout(() => {
      showToast('✓ Welcome back to Nova Shop!', 'success');
      sessionStorage.setItem('novaUser', document.getElementById('email').value);
      setTimeout(() => window.location.href = 'index.html', 800);
    }, 1500);
  });

  function validateField(id, fields) {
    const input = document.getElementById(id);
    if (!input) return true;
    const result = Validator.validate(input, fields[id].rules);
    if (result === true) { Validator.showSuccess(input); return true; }
    Validator.showError(input, result); return false;
  }
}

// ——— Register Form ———
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const fields = {
    firstName: { rules: [Validator.rules.required, Validator.rules.minLength(2)] },
    lastName: { rules: [Validator.rules.required, Validator.rules.minLength(2)] },
    email: { rules: [Validator.rules.required, Validator.rules.email] },
    phone: { rules: [Validator.rules.required, Validator.rules.phone] },
    password: { rules: [Validator.rules.required, Validator.rules.password] },
    confirmPassword: { rules: [Validator.rules.required, Validator.rules.match('password')] }
  };

  // Password strength
  const passwordInput = document.getElementById('password');
  if (passwordInput) {
    passwordInput.addEventListener('input', () => {
      const strength = getPasswordStrength(passwordInput.value);
      updateStrengthBar(strength);
    });
  }

  Object.keys(fields).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id, fields));
    input.addEventListener('input', () => { if (input.classList.contains('error')) validateField(id, fields); });
  });

  // Terms checkbox
  const termsCheck = document.getElementById('termsAccepted');

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    Object.keys(fields).forEach(id => { if (!validateField(id, fields)) valid = false; });

    if (termsCheck && !termsCheck.checked) {
      showToast('⚠️ Please accept the Terms & Conditions', 'error'); valid = false;
    }

    if (!valid) return;
    const btn = form.querySelector('[type="submit"]');
    btn.textContent = '⏳ Creating account...';
    btn.disabled = true;
    setTimeout(() => {
      showToast('🎉 Account created! Welcome to Nova Shop!', 'success');
      setTimeout(() => window.location.href = 'login.html', 1000);
    }, 1800);
  });

  function validateField(id, fields) {
    const input = document.getElementById(id);
    if (!input) return true;
    const result = Validator.validate(input, fields[id].rules);
    if (result === true) { Validator.showSuccess(input); return true; }
    Validator.showError(input, result); return false;
  }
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
    { width: '100%', color: '#16a34a', label: '🔒 Very strong' },
  ];
  const level = levels[Math.min(score, 5)];
  fill.style.width = level.width;
  fill.style.background = level.color;
  text.textContent = level.label;
}

// ——— Toggle Password Visibility ———
function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  });
}

// ——— Newsletter ———
function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (!input?.value || !/\S+@\S+\.\S+/.test(input.value)) {
      showToast('⚠️ Enter a valid email address', 'error'); return;
    }
    showToast('🎉 You\'re subscribed! Check your inbox.', 'success');
    input.value = '';
  });
}

// ——— View Toggle (grid/list) ———
function initViewToggle() {
  const btns = document.querySelectorAll('.view-btn');
  const grid = document.querySelector('.products-grid');
  if (!btns.length || !grid) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const isGrid = btn.dataset.view === 'grid';
      grid.style.gridTemplateColumns = isGrid ? '' : '1fr';
    });
  });
}

// ——— Intersection Observer for animations ———
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.product-card:not(.animate-in), .section-header:not(.animate-in)').forEach(el => observer.observe(el));
}

// ——— Utilities ———
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ——— Init on DOMContentLoaded ———
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  initNavbar();
  setActiveNavLink();
  initProductCards();
  initCategoryFilter();
  initSortSelect();
  initRangeSlider();
  initColorSwatches();
  initPromoCopy();
  renderCartPage();
  initCouponCode();
  initCheckout();
  initLoginForm();
  initRegisterForm();
  initPasswordToggles();
  initNewsletter();
  initViewToggle();
  initScrollAnimations();
});