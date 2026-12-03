document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navbar = document.getElementById('mainNavbar');
  const backToTop = document.getElementById('backToTop');
  const navLinks = document.querySelectorAll('.navbar .nav-link[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  const navbarCollapse = document.getElementById('navbarNav');

  /* ---------------- Helpers ---------------- */
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const starsHtml = (rating, reviews) => {
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) html += '<i class="bi bi-star-fill"></i>';
      else if (rating >= i - 0.5) html += '<i class="bi bi-star-half"></i>';
      else html += '<i class="bi bi-star"></i>';
    }
    html += `<span class="rating-text">${rating.toFixed(1)} (${reviews} reviews)</span>`;
    return html;
  };
  const getProduct = (id) => PERFUMES.find((p) => p.id === Number(id));

  /* ---------------- Particles ---------------- */
  const particlesContainer = document.getElementById('floatingParticles');
  if (particlesContainer && !prefersReduced) {
    const count = window.innerWidth < 768 ? 14 : 28;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 2 + Math.random() * 4;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (12 + Math.random() * 18) + 's';
      p.style.animationDelay = (Math.random() * 15) + 's';
      p.style.opacity = (0.12 + Math.random() * 0.35).toFixed(2);
      particlesContainer.appendChild(p);
    }
  }

  /* ---------------- Hero background slider ---------------- */
  const heroSlides = document.querySelectorAll('.hero-bg-slide');
  if (heroSlides.length > 1 && !prefersReduced) {
    let heroIdx = 0;
    setInterval(() => {
      heroSlides[heroIdx].classList.remove('active');
      heroIdx = (heroIdx + 1) % heroSlides.length;
      heroSlides[heroIdx].classList.add('active');
    }, 5000);
  }

  /* ---------------- Navbar ---------------- */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    backToTop.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navbarCollapse.classList.contains('show')) {
        const bs = bootstrap.Collapse.getInstance(navbarCollapse);
        if (bs) bs.hide();
      }
    });
  });

  const setActiveLink = () => {
    const scrollPos = window.scrollY + 120;
    let currentId = '';
    sections.forEach((section) => {
      const top = section.offsetTop;
      const h = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + h) currentId = section.id;
    });
    navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`));
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------- Reveal ---------------- */
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealElements.forEach((el) => observer.observe(el));
  }

  /* ---------------- Stat counter ---------------- */
  const counters = document.querySelectorAll('.stat-number[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = target === 50 ? 'K+' : (target === 360 ? '°' : '+');
    let current = 0;
    const step = Math.max(1, Math.floor(target / 50));
    const tick = () => {
      current += step;
      if (current >= target) { el.textContent = target + suffix; return; }
      el.textContent = current + suffix;
      requestAnimationFrame(tick);
    };
    tick();
  };
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { animateCounter(e.target); cObs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cObs.observe(c));
  } else {
    counters.forEach((c) => { const t = parseInt(c.dataset.count, 10); c.textContent = t + (t === 50 ? 'K+' : t === 360 ? '°' : '+'); });
  }

  /* ---------------- Toast ---------------- */
  const toastEl = document.getElementById('cartToast');
  const toastBody = document.getElementById('cartToastBody');
  const cartToast = toastEl ? new bootstrap.Toast(toastEl, { delay: 2600 }) : null;
  const showToast = (msg) => { if (!cartToast || !toastBody) return; toastBody.textContent = msg; cartToast.show(); };

  /* ---------------- 360 Viewer ---------------- */
  function createViewer(rotator, options = {}) {
    let rotation = 0, dragging = false, startX = 0, startRot = 0, autoId = null;
    const speed = options.autoSpeed || 0.18;
    const apply = () => { rotator.style.transform = `rotateY(${rotation}deg)`; };
    const stopAuto = () => { if (autoId) { cancelAnimationFrame(autoId); autoId = null; } };
    const startAuto = () => {
      if (prefersReduced) return;
      stopAuto();
      const step = () => {
        if (dragging) { autoId = requestAnimationFrame(step); return; }
        rotation += speed; apply(); autoId = requestAnimationFrame(step);
      };
      autoId = requestAnimationFrame(step);
    };
    const onDown = (e) => {
      dragging = true; stopAuto();
      startX = e.clientX ?? (e.touches && e.touches[0].clientX) ?? 0;
      startRot = rotation;
      rotator.classList.add('dragging');
      rotator.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const x = e.clientX ?? (e.touches && e.touches[0].clientX) ?? 0;
      rotation = startRot + (x - startX) * 0.6;
      apply();
    };
    const onUp = () => { if (!dragging) return; dragging = false; rotator.classList.remove('dragging'); startAuto(); };
    rotator.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    rotator.addEventListener('dragstart', (e) => e.preventDefault());
    apply();
    return { rotate: (deg) => { stopAuto(); rotation += deg; apply(); startAuto(); }, startAuto, stopAuto, reset: () => { rotation = 0; apply(); } };
  }

  const heroRotator = document.getElementById('heroRotator');
  const heroViewer = heroRotator ? createViewer(heroRotator, { autoSpeed: 0.15 }) : null;
  document.getElementById('heroRotateLeft')?.addEventListener('click', () => heroViewer?.rotate(-30));
  document.getElementById('heroRotateRight')?.addEventListener('click', () => heroViewer?.rotate(30));

  /* ---------------- Hero card drag ---------------- */
  const heroCard = document.getElementById('hero3dCard');
  if (heroCard && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    heroCard.style.animation = 'none';
    let dragging = false, sx = 0, sy = 0, rx = 4, ry = -8;
    const apply = () => heroCard.style.transform = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    apply();
    heroCard.addEventListener('pointerdown', (e) => { dragging = true; sx = e.clientX; sy = e.clientY; heroCard.setPointerCapture?.(e.pointerId); });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      ry += (e.clientX - sx) * 0.15;
      rx -= (e.clientY - sy) * 0.12;
      rx = Math.max(-15, Math.min(15, rx));
      ry = Math.max(-25, Math.min(25, ry));
      sx = e.clientX; sy = e.clientY; apply();
    });
    window.addEventListener('pointerup', () => { dragging = false; });
  }

  /* =========================================================
     CART
  ========================================================= */
  const CART_KEY = 'niks_cart_v1';
  const ORDERS_KEY = 'niks_orders_v1';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  if (!Array.isArray(cart)) cart = [];
  cart = cart.filter((item) => getProduct(item.id));
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { orders = []; }
  if (!Array.isArray(orders)) orders = [];

  const cartCountEl = document.getElementById('cartCount');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartSummaryEl = document.getElementById('cartSummary');
  const cartOffcanvasEl = document.getElementById('cartOffcanvas');
  const cartOffcanvas = cartOffcanvasEl ? new bootstrap.Offcanvas(cartOffcanvasEl) : null;
  const ordersOffcanvasEl = document.getElementById('ordersOffcanvas');
  const ordersOffcanvas = ordersOffcanvasEl ? new bootstrap.Offcanvas(ordersOffcanvasEl) : null;

  const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); };
  const saveOrders = () => { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); };

  const cartTotals = (cod = false) => {
    const subtotal = cart.reduce((sum, item) => {
      const p = getProduct(item.id);
      return p ? sum + p.price * item.qty : sum;
    }, 0);
    const totalQty = cart.reduce((n, item) => n + item.qty, 0);
    const delivery = subtotal === 0 || subtotal >= 2999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.18);
    const codFee = cod ? 49 : 0;
    return { subtotal, totalQty, delivery, tax, codFee, total: subtotal + delivery + tax + codFee };
  };

  function updateCartBadge() {
    const { totalQty } = cartTotals();
    if (cartCountEl) {
      cartCountEl.textContent = totalQty;
      cartCountEl.classList.toggle('show', totalQty > 0);
    }
  }

  function addToCart(id, qty = 1) {
    const p = getProduct(id);
    if (!p) return;
    const existing = cart.find((item) => item.id === p.id);
    if (existing) existing.qty += qty;
    else cart.push({ id: p.id, qty });
    saveCart();
    updateCartBadge();
    renderCart();
    showToast(`"${p.name}" added to your bag.`);
  }

  function renderCart() {
    if (!cartItemsEl) return;
    const { subtotal, delivery, tax, total, totalQty } = cartTotals();
    const hasItems = cart.length > 0;
    cartEmptyEl?.classList.toggle('d-none', hasItems);
    cartSummaryEl?.classList.toggle('d-none', !hasItems);

    cartItemsEl.innerHTML = cart.map((item) => {
      const p = getProduct(item.id);
      if (!p) return '';
      return `
        <div class="cart-item" data-id="${p.id}">
          <div class="cart-item-img"><img src="${p.image}" alt="${p.name}"></div>
          <div class="cart-item-info">
            <h4>${p.name}</h4>
            <p>${p.family} &middot; ${p.size}</p>
            <div class="cart-item-bottom">
              <div class="qty-control" aria-label="Quantity for ${p.name}">
                <button class="qty-btn" data-action="dec" data-id="${p.id}" aria-label="Decrease quantity">−</button>
                <span class="qty-val">${item.qty}</span>
                <button class="qty-btn" data-action="inc" data-id="${p.id}" aria-label="Increase quantity">+</button>
              </div>
              <span class="cart-item-price">${inr(p.price * item.qty)}</span>
            </div>
          </div>
          <button class="cart-remove" data-action="remove" data-id="${p.id}" aria-label="Remove ${p.name}"><i class="bi bi-x-lg"></i></button>
        </div>`;
    }).join('');

    document.getElementById('cartSubtotal').textContent = inr(subtotal);
    document.getElementById('cartDelivery').textContent = delivery === 0 ? 'Free' : inr(delivery);
    document.getElementById('cartTax').textContent = inr(tax);
    document.getElementById('cartTotal').textContent = inr(total);

    cartItemsEl.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const action = btn.dataset.action;
        const entry = cart.find((c) => c.id === id);
        if (!entry) return;
        if (action === 'inc') entry.qty += 1;
        if (action === 'dec') entry.qty -= 1;
        if (action === 'remove' || entry.qty <= 0) cart = cart.filter((c) => c.id !== id);
        saveCart();
        updateCartBadge();
        renderCart();
      });
    });

    if (totalQty === 0) updateCartBadge();
  }

  /* =========================================================
     CHECKOUT
  ========================================================= */
  const checkoutModalEl = document.getElementById('checkoutModal');
  const checkoutModal = checkoutModalEl ? new bootstrap.Modal(checkoutModalEl) : null;
  const checkoutSummaryEl = document.getElementById('checkoutSummary');
  const checkoutFeedback = document.getElementById('checkoutFeedback');
  const paymentMethodsEl = document.getElementById('paymentMethods');
  const paymentFieldsEl = document.getElementById('paymentFields');
  const payBtn = document.getElementById('payBtn');
  let selectedPayment = 'UPI';

  function currentPayment() {
    const checked = paymentMethodsEl?.querySelector('input[name="paymentMethod"]:checked');
    return checked ? checked.value : 'UPI';
  }

  function renderCheckoutSummary() {
    if (!checkoutSummaryEl) return;
    const cod = currentPayment() === 'COD';
    const { subtotal, delivery, tax, codFee, total } = cartTotals(cod);
    checkoutSummaryEl.innerHTML = `
      <div class="checkout-items">
        ${cart.map((item) => {
          const p = getProduct(item.id);
          return p ? `<div class="checkout-item"><span><strong>${p.name}</strong> <em>× ${item.qty}</em></span><span>${inr(p.price * item.qty)}</span></div>` : '';
        }).join('')}
      </div>
      <div class="summary-row"><span>Subtotal</span><span>${inr(subtotal)}</span></div>
      <div class="summary-row"><span>Delivery</span><span>${delivery === 0 ? 'Free' : inr(delivery)}</span></div>
      <div class="summary-row"><span>GST (18%)</span><span>${inr(tax)}</span></div>
      ${codFee ? `<div class="summary-row"><span>COD handling</span><span>${inr(codFee)}</span></div>` : ''}
      <div class="summary-row summary-total"><span>Total Payable</span><span>${inr(total)}</span></div>`;
    if (payBtn) payBtn.innerHTML = cod
      ? '<i class="bi bi-cash-coin me-2"></i>Place COD Order'
      : `<i class="bi bi-lock-fill me-2"></i>Pay ${inr(total)} Securely`;
  }

  function showPaymentPanel(method) {
    selectedPayment = method;
    paymentFieldsEl?.querySelectorAll('.payment-panel').forEach((panel) => {
      panel.classList.toggle('d-none', panel.dataset.method !== method);
    });
    renderCheckoutSummary();
  }

  paymentMethodsEl?.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => showPaymentPanel(radio.value));
  });

  function openCheckout() {
    if (cart.length === 0) { showToast('Your bag is empty. Add a perfume first.'); return; }
    const checked = paymentMethodsEl?.querySelector('input[name="paymentMethod"]:checked');
    if (checked) checked.checked = true;
    showPaymentPanel(currentPayment());
    checkoutFeedback.textContent = '';
    checkoutFeedback.className = 'checkout-feedback';
    cartOffcanvas?.hide();
    setTimeout(() => checkoutModal?.show(), 300);
  }

  document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);
  document.getElementById('openCartBtn')?.addEventListener('click', () => cartOffcanvas?.show());

  /* ---------------- Orders ---------------- */
  const ordersBodyEl = document.getElementById('ordersBody');
  const successModalEl = document.getElementById('orderSuccessModal');
  const successModal = successModalEl ? new bootstrap.Modal(successModalEl) : null;

  function renderOrders() {
    if (!ordersBodyEl) return;
    if (!orders.length) {
      ordersBodyEl.innerHTML = `
        <div class="cart-empty">
          <i class="bi bi-receipt"></i>
          <h4>No orders yet</h4>
          <p>Your purchased perfumes will appear here after checkout.</p>
          <button class="btn btn-brand" data-bs-dismiss="offcanvas">Shop Perfumes</button>
        </div>`;
      return;
    }
    ordersBodyEl.innerHTML = orders.map((order) => `
      <div class="order-card">
        <div class="order-head">
          <div>
            <span class="order-id">${order.id}</span>
            <span class="order-date">${order.date}</span>
          </div>
          <span class="order-status"><i class="bi bi-check-circle-fill"></i> ${order.status}</span>
        </div>
        <div class="order-items">
          ${order.items.map((item) => `
            <div class="order-item">
              <img src="${item.image}" alt="${item.name}">
              <div><strong>${item.name}</strong><span>${item.qty} × ${inr(item.price)}</span></div>
            </div>`).join('')}
        </div>
        <div class="order-foot">
          <span>${order.payment} &middot; ${order.items.reduce((n, i) => n + i.qty, 0)} item(s)</span>
          <strong>${inr(order.total)}</strong>
        </div>
      </div>`).join('');
  }

  document.getElementById('openOrdersBtn')?.addEventListener('click', () => { renderOrders(); ordersOffcanvas?.show(); });

  function orderNumber() {
    return 'NP-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
  }

  const checkoutForm = document.getElementById('checkoutForm');
  checkoutForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    checkoutFeedback.className = 'checkout-feedback';
    checkoutFeedback.textContent = '';

    const name = document.getElementById('coName').value.trim();
    const phone = document.getElementById('coPhone').value.trim();
    const email = document.getElementById('coEmail').value.trim();
    const pincode = document.getElementById('coPincode').value.trim();
    const address = document.getElementById('coAddress').value.trim();
    const city = document.getElementById('coCity').value.trim();
    const state = document.getElementById('coState').value.trim();
    const method = currentPayment();

    const fail = (msg, field) => {
      checkoutFeedback.textContent = msg;
      checkoutFeedback.classList.add('error');
      field?.focus();
      return false;
    };

    if (!name) return fail('Please enter your full name.', document.getElementById('coName'));
    if (!/^[6-9]\d{9}$/.test(phone)) return fail('Please enter a valid 10-digit mobile number.', document.getElementById('coPhone'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid email address.', document.getElementById('coEmail'));
    if (!/^\d{6}$/.test(pincode)) return fail('Please enter a valid 6-digit PIN code.', document.getElementById('coPincode'));
    if (!address) return fail('Please enter your delivery address.', document.getElementById('coAddress'));
    if (!city) return fail('Please enter your city.', document.getElementById('coCity'));
    if (!state) return fail('Please enter your state.', document.getElementById('coState'));

    if (method === 'UPI') {
      const upi = document.getElementById('upiId').value.trim();
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) return fail('Please enter a valid UPI ID (example: yourname@upi).', document.getElementById('upiId'));
    }
    if (method === 'Card') {
      const num = document.getElementById('cardNumber').value.replace(/\s/g, '');
      const exp = document.getElementById('cardExpiry').value.trim();
      const cvv = document.getElementById('cardCvv').value.trim();
      if (!/^\d{13,19}$/.test(num)) return fail('Please enter a valid card number.', document.getElementById('cardNumber'));
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return fail('Please enter expiry as MM/YY.', document.getElementById('cardExpiry'));
      if (!/^\d{3,4}$/.test(cvv)) return fail('Please enter a valid CVV.', document.getElementById('cardCvv'));
    }
    if (method === 'NetBanking' && !document.getElementById('bankSelect').value) {
      return fail('Please select your bank.', document.getElementById('bankSelect'));
    }

    if (cart.length === 0) return fail('Your bag is empty.');

    const cod = method === 'COD';
    const totals = cartTotals(cod);
    const items = cart.map((item) => {
      const p = getProduct(item.id);
      return { id: p.id, name: p.name, price: p.price, qty: item.qty, image: p.image };
    });

    const order = {
      id: orderNumber(),
      date: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      status: cod ? 'Confirmed (COD)' : 'Paid & Confirmed',
      payment: method === 'COD' ? 'Cash on Delivery' : method,
      customer: { name, phone, email, address, city, state, pincode },
      items,
      subtotal: totals.subtotal,
      delivery: totals.delivery,
      tax: totals.tax,
      codFee: totals.codFee,
      total: totals.total
    };

    payBtn.disabled = true;
    const originalBtn = payBtn.innerHTML;
    payBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing payment...';

    setTimeout(() => {
      orders.unshift(order);
      saveOrders();
      cart = [];
      saveCart();
      updateCartBadge();
      renderCart();
      checkoutModal?.hide();
      checkoutForm.reset();
      payBtn.disabled = false;
      payBtn.innerHTML = originalBtn;
      showSuccess(order);
    }, 1100);
  });

  function showSuccess(order) {
    const totalLabel = order.payment === 'Cash on Delivery' ? 'Amount Due' : 'Total Paid';
    document.getElementById('successMeta').innerHTML = `
      <div><span>Order ID</span><strong>${order.id}</strong></div>
      <div><span>Payment</span><strong>${order.payment}</strong></div>
      <div><span>${totalLabel}</span><strong>${inr(order.total)}</strong></div>
      <div><span>Delivery To</span><strong>${order.customer.name}, ${order.customer.city}</strong></div>`;
    document.getElementById('successItems').innerHTML = order.items.map((item) => `
      <div class="success-item">
        <img src="${item.image}" alt="${item.name}">
        <div><strong>${item.name}</strong><span>${item.qty} × ${inr(item.price)}</span></div>
        <span class="success-item-price">${inr(item.price * item.qty)}</span>
      </div>`).join('');
    renderOrders();
    successModal?.show();
  }

  /* ---------------- Products grid ---------------- */
  const grid = document.getElementById('productGrid');
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const resultsCount = document.getElementById('resultsCount');
  let activeFilter = 'all';
  let searchTerm = '';

  function getFiltered() {
    return PERFUMES.filter((p) => {
      const matchFilter = activeFilter === 'all' || p.family === activeFilter;
      const q = searchTerm.toLowerCase().trim();
      const matchSearch = !q || [p.name, p.family, p.type, p.topNotes, p.middleNotes, p.baseNotes, p.occasion, p.description].join(' ').toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }

  function renderProducts() {
    const list = getFiltered();
    if (resultsCount) resultsCount.textContent = `Showing ${list.length} of ${PERFUMES.length} perfumes`;
    grid.innerHTML = list.map((p) => `
      <div class="col-sm-6 col-lg-4 col-xl-3 reveal">
        <div class="product-card tilt-card">
          <div class="product-image">
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
            <img src="${p.image}" alt="${p.name} perfume bottle" loading="lazy">
            <button class="product-360-btn" data-id="${p.id}" aria-label="360 preview of ${p.name}"><i class="bi bi-badge-3d"></i> 360°</button>
          </div>
          <div class="product-info">
            <p class="product-category">${p.family} &middot; ${p.type}</p>
            <h3 class="product-name">${p.name}</h3>
            <p class="product-notes"><strong>Notes:</strong> ${p.topNotes}</p>
            <div class="product-meta">
              <span><i class="bi bi-clock"></i>${p.longevity}</span>
              <span><i class="bi bi-droplet"></i>${p.size}</span>
            </div>
            <div class="product-footer">
              <span class="product-price">${inr(p.price)}</span>
              <div class="product-actions">
                <button class="btn-detail" data-id="${p.id}">Details</button>
                <button class="btn btn-outline-dark btn-sm add-cart" data-id="${p.id}" data-product="${p.name}" aria-label="Add ${p.name} to bag"><i class="bi bi-bag-plus"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>`).join('');

    const newReveals = grid.querySelectorAll('.reveal:not(.visible)');
    if (prefersReduced || !('IntersectionObserver' in window)) {
      newReveals.forEach((el) => el.classList.add('visible'));
    } else {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      newReveals.forEach((el) => obs.observe(el));
    }
    attachCardEvents();
    attachTilt();
  }

  function attachCardEvents() {
    grid.querySelectorAll('.add-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (!getProduct(id)) return;
        btn.disabled = true;
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="bi bi-check2"></i>';
        addToCart(id);
        setTimeout(() => { btn.innerHTML = original; btn.disabled = false; }, 1400);
      });
    });
    grid.querySelectorAll('.btn-detail, .product-360-btn').forEach((btn) => {
      btn.addEventListener('click', () => openModal(parseInt(btn.dataset.id, 10)));
    });
  }

  function attachTilt() {
    if (prefersReduced || !window.matchMedia('(pointer: fine)').matches) return;
    grid.querySelectorAll('.tilt-card:not([data-tilt])').forEach((card) => {
      card.setAttribute('data-tilt', '1');
      let raf = null;
      const onMove = (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const ry = (x - 0.5) * 10;
        const rx = (0.5 - y) * 10;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`; });
      };
      const reset = () => { if (raf) cancelAnimationFrame(raf); card.style.transform = ''; };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', reset);
    });
  }

  /* ---------------- Product modal ---------------- */
  const modalEl = document.getElementById('productModal');
  const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
  const modalRotator = document.getElementById('modalRotator');
  const modalViewer = modalRotator ? createViewer(modalRotator, { autoSpeed: 0.2 }) : null;
  document.getElementById('modalRotateLeft')?.addEventListener('click', () => modalViewer?.rotate(-30));
  document.getElementById('modalRotateRight')?.addEventListener('click', () => modalViewer?.rotate(30));
  let currentModalProduct = null;

  function openModal(id) {
    const p = getProduct(id);
    if (!p || !modal) return;
    currentModalProduct = p;
    document.getElementById('productModalLabel').textContent = p.name + ' details';
    document.getElementById('modalCategory').textContent = `${p.family} · ${p.type}`;
    document.getElementById('modalName').textContent = p.name;
    document.getElementById('modalRating').innerHTML = starsHtml(p.rating, p.reviews);
    document.getElementById('modalPrice').textContent = inr(p.price);
    document.getElementById('modalDesc').textContent = p.description;
    document.getElementById('modalTop').textContent = p.topNotes;
    document.getElementById('modalMiddle').textContent = p.middleNotes;
    document.getElementById('modalBase').textContent = p.baseNotes;
    document.getElementById('modalSize').textContent = p.size;
    document.getElementById('modalLongevity').textContent = p.longevity;
    document.getElementById('modalSillage').textContent = p.sillage;
    document.getElementById('modalOccasion').textContent = p.occasion;
    document.getElementById('modalSku').textContent = p.sku;
    const img = document.getElementById('modalViewerImg');
    img.src = p.image;
    img.alt = p.name + ' 360 preview';
    modalViewer?.reset();
    modal.show();
  }

  document.getElementById('modalAddCart')?.addEventListener('click', () => {
    if (currentModalProduct) addToCart(currentModalProduct.id);
  });
  modalEl?.addEventListener('hidden.bs.modal', () => modalViewer?.stopAuto());
  modalEl?.addEventListener('shown.bs.modal', () => modalViewer?.startAuto());

  /* ---------------- Filters & search ---------------- */
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderProducts();
    });
  });
  searchInput?.addEventListener('input', (e) => { searchTerm = e.target.value; renderProducts(); });

  /* ---------------- Newsletter ---------------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterFeedback = document.getElementById('newsletterFeedback');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      newsletterFeedback.className = 'newsletter-feedback';
      if (!email) { newsletterFeedback.textContent = 'Please enter your email address.'; newsletterFeedback.classList.add('error'); newsletterEmail.focus(); return; }
      if (!valid) { newsletterFeedback.textContent = 'Please enter a valid email address.'; newsletterFeedback.classList.add('error'); newsletterEmail.focus(); return; }
      newsletterFeedback.textContent = 'Thank you for subscribing! Welcome to the Niks Perfume world.';
      newsletterFeedback.classList.add('success');
      newsletterForm.reset();
    });
  }

  /* ---------------- Init ---------------- */
  updateCartBadge();
  renderCart();
  renderOrders();
  renderProducts();
});