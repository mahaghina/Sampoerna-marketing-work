(() => {
  'use strict';

  const ENTRY_ROLE_KEY = 'sampoerna_entry_role_v1';
  const ADMIN_SESSION_KEY = 'sampoerna_admin_session_v1';
  const CART_STORAGE_KEY = 'sampoerna_cart_v1';
  const ORDERS_STORAGE_KEY = 'sampoerna_orders_v1';
  const INQUIRIES_STORAGE_KEY = 'sampoerna_inquiries_v1';
  const INVENTORY_STORAGE_KEY = 'sampoerna_inventory_v1';
  const FEEDBACK_STORAGE_KEY = 'sampoerna_feedback_v1';

  const SHIPPING_FEE = 15000;
  const FREE_SHIPPING_MIN = 100000;

  const DEMO_CREDENTIALS = {
    usernames: ['admin', 'admin@sampoerna.id'],
    password: 'sampoerna1913',
  };

  const CATALOG = [
    { id: 'sampoerna-mild', name: 'Sampoerna Mild', subtitle: 'SKM LTLN · 16 Batang', price: 35000, defaultStock: 120 },
    { id: 'sampoerna-mild-menthol', name: 'Sampoerna Mild Menthol', subtitle: 'SKM LTLN Menthol · 16 Batang', price: 36000, defaultStock: 95 },
    { id: 'a-splash-gala', name: 'A Splash Gala', subtitle: 'Kapsul Apel & Mint · 16 Batang', price: 34000, defaultStock: 84 },
    { id: 'a-splash-royal', name: 'A Splash Royal', subtitle: 'Kapsul Beri Gelap · 16 Batang', price: 34000, defaultStock: 76 },
    { id: 'a-splash-sunny', name: 'A Splash Sunny', subtitle: 'Kapsul Tropis Sitrus · 16 Batang', price: 34000, defaultStock: 90 },
  ];

  const PRODUCTS = Object.fromEntries(CATALOG.map((p) => [p.id, p]));

  const SEED_ORDERS = [
    {
      id: 'SMP-191301',
      createdAt: '2026-12-07T09:15:00+07:00',
      buyerName: 'Aditya Pratama',
      buyerPhone: '081298761234',
      buyerAddress: 'Jl. Tunjungan No. 42, Genteng',
      buyerCity: 'Surabaya',
      paymentMethod: 'QRIS Instan',
      items: [
        { id: 'sampoerna-mild', name: 'Sampoerna Mild', price: 35000, qty: 3, lineTotal: 105000 },
        { id: 'a-splash-gala', name: 'A Splash Gala', price: 34000, qty: 2, lineTotal: 68000 },
      ],
      totalQty: 5,
      subtotal: 173000,
      shipping: 0,
      grandTotal: 173000,
      status: 'Selesai',
    },
    {
      id: 'SMP-191302',
      createdAt: '2026-12-07T11:40:00+07:00',
      buyerName: 'Rina Kusuma',
      buyerPhone: '081322114455',
      buyerAddress: 'Jl. Kemang Raya No. 18',
      buyerCity: 'Jakarta Selatan',
      paymentMethod: 'Transfer Bank Virtual Account',
      items: [
        { id: 'sampoerna-mild-menthol', name: 'Sampoerna Mild Menthol', price: 36000, qty: 2, lineTotal: 72000 },
        { id: 'a-splash-royal', name: 'A Splash Royal', price: 34000, qty: 1, lineTotal: 34000 },
      ],
      totalQty: 3,
      subtotal: 106000,
      shipping: 0,
      grandTotal: 106000,
      status: 'Dikirim',
    },
    {
      id: 'SMP-191303',
      createdAt: '2026-12-07T14:22:00+07:00',
      buyerName: 'Dimas Wijaya',
      buyerPhone: '085677889900',
      buyerAddress: 'Jl. Dago Pakar Barat No. 9',
      buyerCity: 'Bandung',
      paymentMethod: 'Bayar di Tempat (COD 21+)',
      items: [
        { id: 'a-splash-sunny', name: 'A Splash Sunny', price: 34000, qty: 2, lineTotal: 68000 },
      ],
      totalQty: 2,
      subtotal: 68000,
      shipping: 15000,
      grandTotal: 83000,
      status: 'Diproses',
    },
  ];

  const SEED_INQUIRIES = [
    {
      id: 'INQ-88210',
      createdAt: '2026-12-07T10:05:00+07:00',
      name: 'Bambang Setiawan',
      email: 'pengadaan@nusantaralounge.co.id',
      organization: 'Nusantara Executive Lounge',
      city: 'Surabaya',
      portfolio: 'full-assortment',
      notes: 'Permintaan pasokan mingguan untuk seluruh lini A Mild dan A Splash (5 karton).',
      status: 'Menunggu',
    },
  ];

  const SEED_FEEDBACK = [
    {
      id: 'FB-901',
      createdAt: '2026-12-07T12:15:00+07:00',
      name: 'Rizky Ramadhan',
      category: 'Saran Produk',
      rating: 5,
      message: 'A Splash Royal dan A Splash Gala rasanya segar sekali. Semoga stok di paket bundel selalu tersedia.',
      status: 'Ditinjau',
    },
    {
      id: 'FB-902',
      createdAt: '2026-12-07T15:30:00+07:00',
      name: 'Dewi Lestari',
      category: 'Pelayanan & Pengiriman',
      rating: 4,
      message: 'Proses belanja dan cek keranjang sangat mudah. Pengiriman gratis di atas Rp 100.000 sangat membantu.',
      status: 'Baru',
    },
  ];

  const formatIDR = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDateTime = (iso) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso || '-';
    }
  };

  /* ==================== SHARED STORAGE HELPERS ==================== */
  const ensureSeededData = () => {
    try {
      if (!localStorage.getItem(ORDERS_STORAGE_KEY)) {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      }
      if (!localStorage.getItem(INQUIRIES_STORAGE_KEY)) {
        localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(SEED_INQUIRIES));
      }
      if (!localStorage.getItem(INVENTORY_STORAGE_KEY)) {
        const inv = {};
        CATALOG.forEach((p) => {
          inv[p.id] = p.defaultStock;
        });
        localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inv));
      }
      if (!localStorage.getItem(FEEDBACK_STORAGE_KEY)) {
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(SEED_FEEDBACK));
      }
    } catch {
      // Ignore storage limits
    }
  };

  const getOrders = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveOrders = (orders) => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  };

  const getInquiries = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(INQUIRIES_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveInquiries = (inquiries) => {
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch {
      // Ignore storage errors
    }
  };

  const getInventory = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };

  const saveInventory = (inv) => {
    try {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inv));
    } catch {
      // Ignore storage errors
    }
  };

  const getFeedbackList = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveFeedbackList = (items) => {
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  };

  ensureSeededData();

  /* ==================== MODE SWITCHING (BUYER vs ADMIN) ==================== */
  const buyerView = document.getElementById('buyer-view');
  const adminView = document.getElementById('admin-view');
  const buyerNav = document.getElementById('buyer-nav');
  const openCartBtn = document.getElementById('open-cart-btn');
  const openHealthModalBtn = document.getElementById('open-health-modal');
  const switchToAdminBtn = document.getElementById('switch-to-admin-btn');
  const switchToBuyerBtn = document.getElementById('switch-to-buyer-btn');
  const adminLogoutBtn = document.getElementById('admin-logout-btn');
  const menuToggleBtn = document.getElementById('menu-toggle');
  const headerModeSubtitle = document.getElementById('header-mode-subtitle');
  const brandHomeLink = document.getElementById('brand-home-link');

  const adminLoginSection = document.getElementById('admin-login-section');
  const adminDashboardSection = document.getElementById('admin-dashboard-section');
  const adminLoginHeading = document.getElementById('admin-login-heading');
  const dashboardHeading = document.getElementById('dashboard-heading');
  const mainHeading = document.getElementById('main-heading');

  let currentMode = 'buyer';

  const isAdminAuthenticated = () => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
    } catch {
      return false;
    }
  };

  const syncAdminViewPanels = () => {
    const authed = isAdminAuthenticated();
    if (adminLoginSection) adminLoginSection.hidden = authed;
    if (adminDashboardSection) adminDashboardSection.hidden = !authed;
    if (adminLogoutBtn) adminLogoutBtn.hidden = currentMode !== 'admin' || !authed;
    if (switchToAdminBtn) {
      switchToAdminBtn.textContent = authed ? 'Dasbor Admin' : 'Login Admin';
    }
    if (authed) {
      renderAdminDashboard();
    }
  };

  const setAppMode = (mode, moveFocus = false) => {
    currentMode = mode === 'admin' ? 'admin' : 'buyer';
    const isAdmin = currentMode === 'admin';

    try {
      sessionStorage.setItem(ENTRY_ROLE_KEY, currentMode);
    } catch {
      // Ignore storage limits
    }

    if (buyerView) buyerView.hidden = isAdmin;
    if (adminView) adminView.hidden = !isAdmin;
    if (buyerNav) buyerNav.hidden = isAdmin;
    if (openCartBtn) openCartBtn.hidden = isAdmin;
    if (openHealthModalBtn) openHealthModalBtn.hidden = isAdmin;
    if (menuToggleBtn) menuToggleBtn.hidden = isAdmin;
    if (switchToAdminBtn) switchToAdminBtn.hidden = isAdmin;
    if (switchToBuyerBtn) switchToBuyerBtn.hidden = !isAdmin;
    if (headerModeSubtitle) {
      headerModeSubtitle.textContent = isAdmin ? 'PORTAL ADMIN · 21+' : 'SEJAK 1913 · SURABAYA';
    }

    syncAdminViewPanels();
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (moveFocus) {
      if (isAdmin) {
        if (isAdminAuthenticated()) {
          dashboardHeading?.focus();
        } else {
          adminLoginHeading?.focus();
        }
      } else {
        mainHeading?.focus();
      }
    }
  };

  /* ==================== ENTRY PORTAL MODAL (BUYER vs ADMIN LOGIN) ==================== */
  const entryDialog = document.getElementById('entry-portal-dialog');
  const ageDenyBtn = document.getElementById('age-deny-btn');
  const entryExitMessage = document.getElementById('entry-exit-message');

  if (entryDialog) {
    let savedRole = null;
    try {
      savedRole = sessionStorage.getItem(ENTRY_ROLE_KEY);
    } catch {
      savedRole = null;
    }

    if (savedRole === 'admin' || savedRole === 'buyer') {
      setAppMode(savedRole, false);
    } else {
      entryDialog.showModal();
    }

    entryDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      if (entryExitMessage) {
        entryExitMessage.classList.add('is-visible');
      }
    });

    entryDialog.addEventListener('close', () => {
      const choice = entryDialog.returnValue;
      entryDialog.returnValue = '';
      if (choice === 'admin') {
        setAppMode('admin', true);
      } else if (choice === 'buyer') {
        setAppMode('buyer', true);
      }
    });

    if (ageDenyBtn && entryExitMessage) {
      ageDenyBtn.addEventListener('click', () => {
        entryExitMessage.classList.add('is-visible');
      });
    }
  }

  /* Mode Switcher Triggers */
  switchToAdminBtn?.addEventListener('click', () => setAppMode('admin', true));
  switchToBuyerBtn?.addEventListener('click', () => setAppMode('buyer', true));
  document.getElementById('hero-admin-btn')?.addEventListener('click', () => setAppMode('admin', true));

  brandHomeLink?.addEventListener('click', (event) => {
    if (currentMode === 'admin') {
      event.preventDefault();
      setAppMode('buyer', true);
    }
  });

  document.getElementById('drawer-admin-btn')?.addEventListener('click', () => {
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    if (mobileDrawer && typeof mobileDrawer.hidePopover === 'function') {
      mobileDrawer.hidePopover();
    }
    setAppMode('admin', true);
  });

  document.getElementById('footer-switch-role-btn')?.addEventListener('click', () => {
    setAppMode(currentMode === 'admin' ? 'buyer' : 'admin', true);
  });

  document.querySelectorAll('[data-footer-buyer-link]').forEach((link) => {
    link.addEventListener('click', () => {
      if (currentMode !== 'buyer') {
        setAppMode('buyer', false);
      }
    });
  });

  /* ==================== INVOKER COMMANDS & DIALOG FALLBACKS ==================== */
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[command][commandfor]').forEach((button) => {
      button.addEventListener('click', () => {
        const targetId = button.getAttribute('commandfor');
        const command = button.getAttribute('command');
        const target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;

        if (command === 'show-modal' && typeof target.showModal === 'function') {
          target.showModal();
        } else if (command === 'close' && typeof target.close === 'function') {
          target.close();
        }
      });
    });
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutsideDialog(event, dialog);
      });
      dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutsideDialog(event, dialog)) {
          dialog.close();
        }
      });
    });
  }

  /* Mobile Popover Drawer auto-close */
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', () => {
        if (typeof mobileDrawer.hidePopover === 'function') {
          mobileDrawer.hidePopover();
        } else {
          mobileDrawer.classList.remove(':popover-open');
        }
      });
    });
  }

  /* Shrinking Header Scroll Fallback */
  const siteHeader = document.getElementById('site-header');
  if (
    siteHeader &&
    !CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')
  ) {
    const syncHeaderState = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 48 || currentMode === 'admin');
    };
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
  }

  /* Scroll Reveal IntersectionObserver Fallback */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => {
      el.classList.add('reveal-pending');
      observer.observe(el);
    });
  }

  /* ==================== PORTFOLIO TABS ==================== */
  const tabsRoot = document.getElementById('portfolio-tabs');
  if (tabsRoot) {
    const tablist = tabsRoot.querySelector('[role="tablist"]');
    const scroller = tabsRoot.querySelector('.tablist-scroller');
    const tabs = Array.from(tabsRoot.querySelectorAll('[role="tab"]'));
    const panels = Array.from(tabsRoot.querySelectorAll('[role="tabpanel"]'));

    const activateTab = (nextTab, moveFocus = false) => {
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.toggleAttribute('focusgroupstart', selected);
        tab.tabIndex = selected ? 0 : -1;
      });

      panels.forEach((panel) => {
        const matches = panel.getAttribute('aria-labelledby') === nextTab.id;
        if (matches) {
          panel.removeAttribute('hidden');
          panel.tabIndex = 0;
        } else {
          panel.setAttribute('hidden', 'until-found');
          panel.removeAttribute('tabindex');
        }
      });

      if (moveFocus) {
        nextTab.focus();
      }
      nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    const hasNativeFocusgroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');
    tabs.forEach((tab) => {
      const isSelected = tab.getAttribute('aria-selected') === 'true';
      tab.tabIndex = isSelected ? 0 : -1;

      tab.addEventListener('click', () => activateTab(tab, false));

      if (hasNativeFocusgroup) {
        tab.addEventListener('focus', () => activateTab(tab, false));
      } else {
        tab.addEventListener('keydown', (event) => {
          const currentIndex = tabs.indexOf(tab);
          let nextIndex = -1;

          if (event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % tabs.length;
          } else if (event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
          } else if (event.key === 'Home') {
            nextIndex = 0;
          } else if (event.key === 'End') {
            nextIndex = tabs.length - 1;
          }

          if (nextIndex !== -1) {
            event.preventDefault();
            activateTab(tabs[nextIndex], true);
          }
        });
      }
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const ownerTabId = panel.getAttribute('aria-labelledby');
        const ownerTab = ownerTabId ? document.getElementById(ownerTabId) : null;
        if (ownerTab) {
          activateTab(ownerTab, false);
        }
      });
    });

    if (
      scroller &&
      tablist &&
      !CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')
    ) {
      const firstTab = tabs[0];
      const lastTab = tabs[tabs.length - 1];
      if (firstTab && lastTab) {
        const fadeObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const hasMore = entry.intersectionRatio < 1;
              scroller.classList.toggle(
                entry.target === firstTab ? 'more-start' : 'more-end',
                hasMore
              );
            }
          },
          { root: scroller, threshold: 1, rootMargin: '1px' }
        );
        fadeObserver.observe(firstTab);
        fadeObserver.observe(lastTab);
      }
    }
  }

  /* ==================== BUYER CART, TOAST & CHECKOUT ==================== */
  const headerCartCount = document.getElementById('header-cart-count');
  const shopCartCount = document.getElementById('shop-cart-count');
  const cartDialog = document.getElementById('cart-dialog');
  const cartEmptyState = document.getElementById('cart-empty-state');
  const cartActiveView = document.getElementById('cart-active-view');
  const orderReceiptView = document.getElementById('order-receipt-view');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartTotalQty = document.getElementById('cart-total-qty');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartShippingEl = document.getElementById('cart-shipping');
  const cartGrandTotalEl = document.getElementById('cart-grand-total');
  const placeOrderBtn = document.getElementById('place-order-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');
  const browseCatalogBtn = document.getElementById('browse-catalog-btn');
  const newOrderBtn = document.getElementById('new-order-btn');
  const receiptToAdminBtn = document.getElementById('receipt-to-admin-btn');

  const cartToast = document.getElementById('cart-toast');
  const cartToastText = document.getElementById('cart-toast-text');
  let toastTimer = null;

  let cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '{}');
    if (saved && typeof saved === 'object') {
      for (const [id, qty] of Object.entries(saved)) {
        if (PRODUCTS[id] && Number.isInteger(qty) && qty > 0) {
          cart[id] = qty;
        }
      }
    }
  } catch {
    cart = {};
  }

  const saveCart = () => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  };

  const getCartTotals = () => {
    let totalQty = 0;
    let subtotal = 0;
    for (const [id, qty] of Object.entries(cart)) {
      const product = PRODUCTS[id];
      if (!product || qty <= 0) continue;
      totalQty += qty;
      subtotal += product.price * qty;
    }
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    return {
      totalQty,
      subtotal,
      shipping,
      grandTotal: subtotal + shipping,
    };
  };

  const hideToast = () => {
    if (!cartToast) return;
    if (typeof cartToast.hidePopover === 'function') {
      try {
        if (cartToast.matches(':popover-open')) {
          cartToast.hidePopover();
        }
      } catch {
        cartToast.classList.remove(':popover-open');
      }
    } else {
      cartToast.classList.remove(':popover-open');
    }
  };

  const showToast = (message) => {
    if (!cartToast || !cartToastText) return;
    if (document.querySelector('dialog[open]')) return;

    cartToastText.textContent = message;
    if (typeof cartToast.showPopover === 'function') {
      try {
        cartToast.showPopover();
      } catch {
        cartToast.classList.add(':popover-open');
      }
    } else {
      cartToast.classList.add(':popover-open');
    }

    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(`${message}. Aksi tersedia: Buka Keranjang.`);
    }

    if (toastTimer) clearTimeout(toastTimer);
    const scheduleAutoHide = () => {
      toastTimer = setTimeout(() => {
        if (cartToast.contains(document.activeElement)) {
          scheduleAutoHide();
          return;
        }
        hideToast();
      }, 4500);
    };
    scheduleAutoHide();
  };

  cartToast?.querySelector('.toast-link-btn')?.addEventListener('click', hideToast);

  const updateQuantity = (productId, nextQty) => {
    if (!PRODUCTS[productId]) return;
    if (nextQty <= 0) {
      delete cart[productId];
    } else {
      cart[productId] = nextQty;
    }
    saveCart();
    renderCartUI();
  };

  const renderCartUI = () => {
    const { totalQty, subtotal, shipping, grandTotal } = getCartTotals();

    if (headerCartCount) headerCartCount.textContent = String(totalQty);
    if (shopCartCount) shopCartCount.textContent = String(totalQty);

    for (const id of Object.keys(PRODUCTS)) {
      const qty = cart[id] || 0;
      const row = document.querySelector(`[data-qty-row="${id}"]`);
      const label = document.querySelector(`[data-qty-label="${id}"]`);
      if (row && label) {
        row.hidden = qty <= 0;
        label.textContent = `${qty} di keranjang`;
      }
    }

    if (!cartItemsList) return;
    cartItemsList.replaceChildren();

    if (totalQty === 0) {
      if (cartEmptyState && orderReceiptView?.hidden !== false) {
        cartEmptyState.hidden = false;
      }
      if (cartActiveView) cartActiveView.hidden = true;
      return;
    }

    if (orderReceiptView) orderReceiptView.hidden = true;
    if (cartEmptyState) cartEmptyState.hidden = true;
    if (cartActiveView) cartActiveView.hidden = false;

    for (const [id, qty] of Object.entries(cart)) {
      const product = PRODUCTS[id];
      if (!product || qty <= 0) continue;

      const li = document.createElement('li');
      li.className = 'cart-item';

      const info = document.createElement('div');
      info.className = 'cart-item-info';
      const nameEl = document.createElement('span');
      nameEl.className = 'cart-item-name';
      nameEl.textContent = product.name;
      const priceEl = document.createElement('span');
      priceEl.className = 'cart-item-price';
      priceEl.textContent = `${formatIDR(product.price)} · ${product.subtitle}`;
      info.append(nameEl, priceEl);

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'qty-step-btn';
      decBtn.textContent = '−';
      decBtn.setAttribute('aria-label', `Kurangi ${product.name}`);
      decBtn.addEventListener('click', () => updateQuantity(id, qty - 1));

      const qtyEl = document.createElement('span');
      qtyEl.className = 'cart-item-qty';
      qtyEl.textContent = String(qty);

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'qty-step-btn';
      incBtn.textContent = '+';
      incBtn.setAttribute('aria-label', `Tambah ${product.name}`);
      incBtn.addEventListener('click', () => updateQuantity(id, qty + 1));

      const subEl = document.createElement('span');
      subEl.className = 'cart-item-subtotal';
      subEl.textContent = formatIDR(product.price * qty);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-item-btn';
      removeBtn.textContent = 'Hapus';
      removeBtn.setAttribute('aria-label', `Hapus ${product.name} dari keranjang`);
      removeBtn.addEventListener('click', () => updateQuantity(id, 0));

      controls.append(decBtn, qtyEl, incBtn, subEl, removeBtn);
      li.append(info, controls);
      cartItemsList.append(li);
    }

    if (cartTotalQty) cartTotalQty.textContent = String(totalQty);
    if (cartSubtotalEl) cartSubtotalEl.textContent = formatIDR(subtotal);
    if (cartShippingEl) {
      cartShippingEl.textContent = shipping === 0 ? 'Gratis' : formatIDR(shipping);
    }
    if (cartGrandTotalEl) cartGrandTotalEl.textContent = formatIDR(grandTotal);
    if (placeOrderBtn) {
      placeOrderBtn.textContent = `Buat Pesanan · ${formatIDR(grandTotal)}`;
    }
  };

  const addToCart = (productId) => {
    const product = PRODUCTS[productId];
    if (!product) return;
    const nextQty = (cart[productId] || 0) + 1;
    cart[productId] = nextQty;
    saveCart();
    renderCartUI();
    showToast(`${product.name} ditambahkan ke keranjang (${nextQty} bungkus).`);
  };

  document.querySelectorAll('[data-add-id]').forEach((button) => {
    button.addEventListener('click', () => {
      addToCart(button.getAttribute('data-add-id'));
    });
  });

  document.querySelectorAll('[data-qty-inc]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-qty-inc');
      updateQuantity(id, (cart[id] || 0) + 1);
    });
  });

  document.querySelectorAll('[data-qty-dec]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-qty-dec');
      updateQuantity(id, (cart[id] || 0) - 1);
    });
  });

  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const productCards = Array.from(document.querySelectorAll('.product-card'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      productCards.forEach((card) => {
        const matches = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !matches;
      });
    });
  });

  clearCartBtn?.addEventListener('click', () => {
    cart = {};
    saveCart();
    renderCartUI();
  });

  browseCatalogBtn?.addEventListener('click', () => {
    cartDialog?.close();
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  });

  newOrderBtn?.addEventListener('click', () => {
    if (orderReceiptView) orderReceiptView.hidden = true;
    renderCartUI();
    cartDialog?.close();
  });

  receiptToAdminBtn?.addEventListener('click', () => {
    if (orderReceiptView) orderReceiptView.hidden = true;
    renderCartUI();
    cartDialog?.close();
    setAppMode('admin', true);
  });

  if (cartDialog) {
    document.querySelectorAll('[commandfor="cart-dialog"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hideToast();
        if (orderReceiptView) orderReceiptView.hidden = true;
        renderCartUI();
      });
    });
  }

  const attachBlurAndInputValidation = (form) => {
    const fields = form.querySelectorAll('input[required], textarea[required], select[required]');
    fields.forEach((field) => {
      let dirty = false;
      field.addEventListener('input', () => {
        dirty = true;
        if (field.checkValidity()) {
          field.removeAttribute('aria-invalid');
        }
      });
      field.addEventListener('blur', () => {
        if (dirty) {
          field.setAttribute('aria-invalid', String(!field.checkValidity()));
        }
      });
    });
  };

  /* Checkout Submission -> Live Updates Orders & Admin Dashboard */
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutStatus = document.getElementById('checkout-status');

  if (checkoutForm && checkoutStatus) {
    attachBlurAndInputValidation(checkoutForm);

    checkoutForm.addEventListener('submit', (event) => {
      event.preventDefault();
      checkoutStatus.classList.remove('is-error');
      checkoutStatus.textContent = '';

      const { totalQty, subtotal, shipping, grandTotal } = getCartTotals();
      if (totalQty === 0) {
        checkoutStatus.classList.add('is-error');
        checkoutStatus.textContent = 'Keranjang masih kosong. Tambahkan minimal 1 produk terlebih dahulu.';
        return;
      }

      const requiredFields = checkoutForm.querySelectorAll('[required]');
      let firstInvalid = null;

      requiredFields.forEach((field) => {
        const valid = field.checkValidity();
        field.setAttribute('aria-invalid', String(!valid));
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        checkoutStatus.classList.add('is-error');
        checkoutStatus.textContent = 'Harap lengkapi data pengiriman dan centang pernyataan usia 21+ tahun.';
        firstInvalid.focus();
        return;
      }

      const buyerName = document.getElementById('buyer-name')?.value.trim() || 'Pembeli';
      const buyerPhone = document.getElementById('buyer-phone')?.value.trim() || '';
      const buyerAddress = document.getElementById('buyer-address')?.value.trim() || '';
      const buyerCity = document.getElementById('buyer-city')?.value.trim() || '';
      const paymentMethod =
        checkoutForm.querySelector('input[name="paymentMethod"]:checked')?.value || 'QRIS Instan';

      const orderId = `SMP-${String(Date.now()).slice(-6)}`;
      const orderItems = [];
      for (const [id, qty] of Object.entries(cart)) {
        const product = PRODUCTS[id];
        if (!product || qty <= 0) continue;
        orderItems.push({
          id,
          name: product.name,
          price: product.price,
          qty,
          lineTotal: product.price * qty,
        });
      }

      const existingOrders = getOrders();
      existingOrders.unshift({
        id: orderId,
        createdAt: new Date().toISOString(),
        buyerName,
        buyerPhone,
        buyerAddress,
        buyerCity,
        paymentMethod,
        items: orderItems,
        totalQty,
        subtotal,
        shipping,
        grandTotal,
        status: 'Baru',
      });
      saveOrders(existingOrders);

      // Immediately update Admin Dashboard state so switching to Admin shows the live result
      renderAdminDashboard();

      const receiptSubtitle = document.getElementById('receipt-subtitle');
      const receiptMeta = document.getElementById('receipt-meta');
      const receiptItems = document.getElementById('receipt-items');
      const receiptHeading = document.getElementById('receipt-heading');

      if (receiptSubtitle) {
        receiptSubtitle.textContent = `Nomor Pesanan ${orderId} atas nama ${buyerName} (${buyerPhone}) ke ${buyerAddress}, ${buyerCity}. Hasil pesanan ini langsung tercatat di Dasbor Admin.`;
      }

      if (receiptMeta) {
        receiptMeta.replaceChildren();
        const entries = [
          ['Nomor Pesanan', orderId],
          ['Metode Pembayaran', paymentMethod],
          ['Total Pembayaran', formatIDR(grandTotal)],
          ['Status', 'Baru · Tersinkron ke Admin'],
        ];
        for (const [term, val] of entries) {
          const wrap = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = term;
          const dd = document.createElement('dd');
          dd.textContent = val;
          wrap.append(dt, dd);
          receiptMeta.append(wrap);
        }
      }

      if (receiptItems) {
        receiptItems.replaceChildren();
        for (const item of orderItems) {
          const li = document.createElement('li');
          const left = document.createElement('span');
          left.textContent = `${item.name} × ${item.qty}`;
          const right = document.createElement('span');
          right.textContent = formatIDR(item.lineTotal);
          li.append(left, right);
          receiptItems.append(li);
        }
        const shipLi = document.createElement('li');
        const shipLeft = document.createElement('span');
        shipLeft.textContent = 'Ongkos Kirim';
        const shipRight = document.createElement('span');
        shipRight.textContent = shipping === 0 ? 'Gratis' : formatIDR(shipping);
        shipLi.append(shipLeft, shipRight);
        receiptItems.append(shipLi);

        const totalLi = document.createElement('li');
        const totalLeft = document.createElement('strong');
        totalLeft.textContent = `Total (${totalQty} bungkus)`;
        const totalRight = document.createElement('strong');
        totalRight.textContent = formatIDR(subtotal + shipping);
        totalLi.append(totalLeft, totalRight);
        receiptItems.append(totalLi);
      }

      cart = {};
      saveCart();
      checkoutForm.reset();
      requiredFields.forEach((field) => field.removeAttribute('aria-invalid'));
      renderCartUI();

      if (cartEmptyState) cartEmptyState.hidden = true;
      if (cartActiveView) cartActiveView.hidden = true;
      if (orderReceiptView) orderReceiptView.hidden = false;
      receiptHeading?.focus();
    });
  }

  /* ==================== TRADE INQUIRY FORM ==================== */
  const inquiryForm = document.getElementById('trade-inquiry-form');
  const formStatus = document.getElementById('form-status');

  if (inquiryForm && formStatus) {
    attachBlurAndInputValidation(inquiryForm);

    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      formStatus.classList.remove('is-error');

      const requiredFields = inquiryForm.querySelectorAll('[required]');
      let firstInvalid = null;

      requiredFields.forEach((field) => {
        const valid = field.checkValidity();
        field.setAttribute('aria-invalid', String(!valid));
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        formStatus.classList.add('is-error');
        formStatus.textContent = 'Harap lengkapi seluruh kolom wajib dan centang konfirmasi usia 21+.';
        firstInvalid.focus();
        return;
      }

      const partnerName = document.getElementById('partner-name')?.value.trim() || 'Mitra';
      const partnerEmail = document.getElementById('partner-email')?.value.trim() || '';
      const partnerCompany = document.getElementById('partner-company')?.value.trim() || '';
      const partnerCity = document.getElementById('partner-city')?.value.trim() || '';
      const portfolioInterest = document.getElementById('portfolio-interest')?.value || '';
      const partnerNotes = document.getElementById('partner-notes')?.value.trim() || '';

      const existingInquiries = getInquiries();
      existingInquiries.unshift({
        id: `INQ-${String(Date.now()).slice(-5)}`,
        createdAt: new Date().toISOString(),
        name: partnerName,
        email: partnerEmail,
        organization: partnerCompany,
        city: partnerCity,
        portfolio: portfolioInterest,
        notes: partnerNotes,
        status: 'Menunggu',
      });
      saveInquiries(existingInquiries);
      renderAdminDashboard();

      formStatus.textContent = `Terima kasih, ${partnerName}. Permintaan kemitraan langsung tercatat di Dasbor Admin.`;
      inquiryForm.reset();
      requiredFields.forEach((field) => field.removeAttribute('aria-invalid'));
    });
  }

  /* ==================== BUYER CRITICISM & SUGGESTIONS (KRITIK & SARAN) ==================== */
  const buyerFeedbackListEl = document.getElementById('buyer-feedback-list');
  const buyerFeedbackForm = document.getElementById('buyer-feedback-form');
  const feedbackStatus = document.getElementById('feedback-status');

  const renderBuyerFeedbackList = () => {
    if (!buyerFeedbackListEl) return;
    const list = getFeedbackList();
    buyerFeedbackListEl.replaceChildren();

    for (const item of list.slice(0, 4)) {
      const li = document.createElement('li');
      li.className = 'buyer-feedback-card';

      const head = document.createElement('div');
      head.className = 'buyer-feedback-head';
      const author = document.createElement('span');
      author.className = 'buyer-feedback-author';
      author.textContent = item.name;
      const badge = document.createElement('span');
      badge.className = 'buyer-feedback-badge';
      badge.textContent = `${item.category} · ${item.rating} ★`;
      head.append(author, badge);

      const text = document.createElement('p');
      text.className = 'buyer-feedback-text';
      text.textContent = item.message;

      const meta = document.createElement('span');
      meta.className = 'buyer-feedback-meta';
      meta.textContent = formatDateTime(item.createdAt);

      li.append(head, text, meta);
      buyerFeedbackListEl.append(li);
    }
  };

  if (buyerFeedbackForm && feedbackStatus) {
    attachBlurAndInputValidation(buyerFeedbackForm);

    buyerFeedbackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      feedbackStatus.classList.remove('is-error');
      feedbackStatus.textContent = '';

      const requiredFields = buyerFeedbackForm.querySelectorAll('[required]');
      let firstInvalid = null;

      requiredFields.forEach((field) => {
        const valid = field.checkValidity();
        field.setAttribute('aria-invalid', String(!valid));
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        feedbackStatus.classList.add('is-error');
        feedbackStatus.textContent = 'Harap isi nama Anda serta pesan kritik atau saran terlebih dahulu.';
        firstInvalid.focus();
        return;
      }

      const name = document.getElementById('feedback-name')?.value.trim() || 'Pembeli';
      const category =
        buyerFeedbackForm.querySelector('input[name="feedbackCategory"]:checked')?.value || 'Saran Produk';
      const rating = Number(
        buyerFeedbackForm.querySelector('input[name="feedbackRating"]:checked')?.value || 5
      );
      const message = document.getElementById('feedback-message')?.value.trim() || '';

      const list = getFeedbackList();
      list.unshift({
        id: `FB-${String(Date.now()).slice(-4)}`,
        createdAt: new Date().toISOString(),
        name,
        category,
        rating,
        message,
        status: 'Baru',
      });
      saveFeedbackList(list);

      renderBuyerFeedbackList();
      renderAdminDashboard();

      feedbackStatus.textContent = `Terima kasih, ${name}. Kritik dan saran Anda telah tersimpan dan diteruskan ke Dasbor Admin.`;
      buyerFeedbackForm.reset();
      requiredFields.forEach((field) => field.removeAttribute('aria-invalid'));
    });
  }

  /* ==================== ADMIN LOGIN & DASHBOARD ==================== */
  const loginForm = document.getElementById('admin-login-form');
  const usernameInput = document.getElementById('admin-username');
  const passwordInput = document.getElementById('admin-password');
  const togglePasswordBtn = document.getElementById('toggle-password-btn');
  const fillDemoBtn = document.getElementById('fill-demo-btn');
  const loginStatus = document.getElementById('login-status');

  const kpiRevenue = document.getElementById('kpi-revenue');
  const kpiOrders = document.getElementById('kpi-orders');
  const kpiOrdersSub = document.getElementById('kpi-orders-sub');
  const kpiUnits = document.getElementById('kpi-units');
  const kpiTopProduct = document.getElementById('kpi-top-product');
  const kpiAov = document.getElementById('kpi-aov');
  const kpiInquiriesSub = document.getElementById('kpi-inquiries-sub');

  const productSalesBars = document.getElementById('product-sales-bars');
  const paymentSummaryList = document.getElementById('payment-summary-list');
  const ordersTableBody = document.getElementById('orders-table-body');
  const ordersEmptyNote = document.getElementById('orders-empty-note');
  const ordersSearchInput = document.getElementById('orders-search-input');
  const ordersStatusFilter = document.getElementById('orders-status-filter');
  const ordersSearchForm = document.getElementById('orders-search-form');
  const inventoryTableBody = document.getElementById('inventory-table-body');
  const inquiriesList = document.getElementById('inquiries-list');
  const inquiriesEmptyNote = document.getElementById('inquiries-empty-note');
  const adminFeedbackListEl = document.getElementById('admin-feedback-list');
  const adminFeedbackEmpty = document.getElementById('admin-feedback-empty');
  const adminFeedbackCount = document.getElementById('admin-feedback-count');
  const adminFeedback = document.getElementById('admin-feedback');

  const exportCsvBtn = document.getElementById('export-csv-btn');
  const resetDemoDataBtn = document.getElementById('reset-demo-data-btn');

  const detailDialog = document.getElementById('order-detail-dialog');
  const detailTitle = document.getElementById('order-detail-title');
  const detailMeta = document.getElementById('detail-meta');
  const detailItems = document.getElementById('detail-items');

  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', () => {
      const showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      togglePasswordBtn.setAttribute('aria-pressed', String(!showing));
      togglePasswordBtn.setAttribute(
        'aria-label',
        showing ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'
      );
      togglePasswordBtn.textContent = showing ? 'Lihat' : 'Tutup';
    });
  }

  if (fillDemoBtn && usernameInput && passwordInput) {
    fillDemoBtn.addEventListener('click', () => {
      usernameInput.value = 'admin@sampoerna.id';
      passwordInput.value = 'sampoerna1913';
      usernameInput.removeAttribute('aria-invalid');
      passwordInput.removeAttribute('aria-invalid');
      if (loginStatus) {
        loginStatus.classList.remove('is-error');
        loginStatus.textContent = 'Akun demo telah diisi. Tekan "Masuk ke Dasbor".';
      }
    });
  }

  if (loginForm && loginStatus) {
    [usernameInput, passwordInput].forEach((input) => {
      input?.addEventListener('input', () => {
        if (input.checkValidity()) input.removeAttribute('aria-invalid');
      });
    });

    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      loginStatus.classList.remove('is-error');
      loginStatus.textContent = '';

      const user = (usernameInput?.value || '').trim().toLowerCase();
      const pass = passwordInput?.value || '';

      if (!user) {
        usernameInput?.setAttribute('aria-invalid', 'true');
        loginStatus.classList.add('is-error');
        loginStatus.textContent = 'Harap isi username atau email admin.';
        usernameInput?.focus();
        return;
      }

      if (!pass) {
        passwordInput?.setAttribute('aria-invalid', 'true');
        loginStatus.classList.add('is-error');
        loginStatus.textContent = 'Harap isi kata sandi admin.';
        passwordInput?.focus();
        return;
      }

      if (!DEMO_CREDENTIALS.usernames.includes(user) || pass !== DEMO_CREDENTIALS.password) {
        usernameInput?.setAttribute('aria-invalid', 'true');
        passwordInput?.setAttribute('aria-invalid', 'true');
        loginStatus.classList.add('is-error');
        loginStatus.textContent = 'Username atau kata sandi salah. Gunakan akun demo yang tertera di bawah.';
        passwordInput?.focus();
        return;
      }

      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
      } catch {
        // Ignore storage errors
      }
      loginForm.reset();
      syncAdminViewPanels();
      dashboardHeading?.focus();
    });
  }

  adminLogoutBtn?.addEventListener('click', () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    syncAdminViewPanels();
    adminLoginHeading?.focus();
  });

  const openOrderDetail = (order) => {
    if (!detailDialog || !detailMeta || !detailItems) return;
    if (detailTitle) detailTitle.textContent = `Pesanan ${order.id}`;

    detailMeta.replaceChildren();
    const metaRows = [
      ['Pelanggan', order.buyerName],
      ['Telepon / WA', order.buyerPhone],
      ['Kota', order.buyerCity],
      ['Alamat', order.buyerAddress],
      ['Pembayaran', order.paymentMethod],
      ['Status', order.status],
    ];
    for (const [label, val] of metaRows) {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = val || '-';
      wrap.append(dt, dd);
      detailMeta.append(wrap);
    }

    detailItems.replaceChildren();
    for (const item of order.items || []) {
      const li = document.createElement('li');
      const left = document.createElement('span');
      left.textContent = `${item.name} × ${item.qty}`;
      const right = document.createElement('span');
      right.textContent = formatIDR(item.lineTotal);
      li.append(left, right);
      detailItems.append(li);
    }

    const totalLi = document.createElement('li');
    const totalLeft = document.createElement('strong');
    totalLeft.textContent = `Total (${order.totalQty} bungkus)`;
    const totalRight = document.createElement('strong');
    totalRight.textContent = formatIDR(order.grandTotal);
    totalLi.append(totalLeft, totalRight);
    detailItems.append(totalLi);

    detailDialog.showModal();
  };

  function renderAdminDashboard() {
    const orders = getOrders();
    const inquiries = getInquiries();
    const inventory = getInventory();

    let totalRevenue = 0;
    let totalUnits = 0;
    let activeOrdersCount = 0;
    const productStats = {};
    CATALOG.forEach((p) => {
      productStats[p.id] = { name: p.name, units: 0, revenue: 0 };
    });
    const paymentStats = {};

    for (const order of orders) {
      totalRevenue += Number(order.grandTotal) || 0;
      totalUnits += Number(order.totalQty) || 0;
      if (order.status !== 'Selesai') activeOrdersCount += 1;

      const pay = order.paymentMethod || 'Lainnya';
      if (!paymentStats[pay]) paymentStats[pay] = { count: 0, total: 0 };
      paymentStats[pay].count += 1;
      paymentStats[pay].total += Number(order.grandTotal) || 0;

      for (const item of order.items || []) {
        if (!productStats[item.id]) {
          productStats[item.id] = { name: item.name, units: 0, revenue: 0 };
        }
        productStats[item.id].units += Number(item.qty) || 0;
        productStats[item.id].revenue += Number(item.lineTotal) || 0;
      }
    }

    const avgOrderValue = orders.length ? Math.round(totalRevenue / orders.length) : 0;
    const sortedProducts = Object.values(productStats).sort((a, b) => b.units - a.units);
    const topProduct = sortedProducts[0];

    if (kpiRevenue) kpiRevenue.textContent = formatIDR(totalRevenue);
    if (kpiOrders) kpiOrders.textContent = String(orders.length);
    if (kpiOrdersSub) kpiOrdersSub.textContent = `${activeOrdersCount} pesanan aktif`;
    if (kpiUnits) kpiUnits.textContent = String(totalUnits);
    if (kpiTopProduct) {
      kpiTopProduct.textContent =
        topProduct && topProduct.units > 0
          ? `Terlaris: ${topProduct.name} (${topProduct.units})`
          : 'Belum ada penjualan';
    }
    if (kpiAov) kpiAov.textContent = formatIDR(avgOrderValue);
    if (kpiInquiriesSub) kpiInquiriesSub.textContent = `${inquiries.length} permintaan kemitraan`;

    if (productSalesBars) {
      productSalesBars.replaceChildren();
      const maxUnits = Math.max(1, ...sortedProducts.map((p) => p.units));

      for (const prod of sortedProducts) {
        const li = document.createElement('li');
        li.className = 'sales-bar-item';

        const meta = document.createElement('div');
        meta.className = 'sales-bar-meta';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'sales-bar-name';
        nameSpan.textContent = prod.name;
        const statsSpan = document.createElement('span');
        statsSpan.className = 'sales-bar-stats';
        statsSpan.textContent = `${prod.units} bungkus · ${formatIDR(prod.revenue)}`;
        meta.append(nameSpan, statsSpan);

        const track = document.createElement('div');
        track.className = 'bar-track';
        const fill = document.createElement('div');
        fill.className = 'bar-fill';
        const pct = prod.units === 0 ? 0 : Math.max(6, Math.round((prod.units / maxUnits) * 100));
        fill.style.inlineSize = `${pct}%`;
        track.append(fill);

        li.append(meta, track);
        productSalesBars.append(li);
      }
    }

    if (paymentSummaryList) {
      paymentSummaryList.replaceChildren();
      const entries = Object.entries(paymentStats);
      if (entries.length === 0) {
        const li = document.createElement('li');
        li.className = 'payment-summary-item';
        li.textContent = 'Belum ada transaksi tercatat.';
        paymentSummaryList.append(li);
      } else {
        for (const [method, info] of entries) {
          const li = document.createElement('li');
          li.className = 'payment-summary-item';
          const left = document.createElement('span');
          left.textContent = `${method} (${info.count}×)`;
          const right = document.createElement('strong');
          right.textContent = formatIDR(info.total);
          li.append(left, right);
          paymentSummaryList.append(li);
        }
      }
    }

    if (ordersTableBody) {
      const query = (ordersSearchInput?.value || '').trim().toLowerCase();
      const statusFilter = ordersStatusFilter?.value || 'all';

      const filteredOrders = orders.filter((order) => {
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        if (!matchesStatus) return false;
        if (!query) return true;
        const haystack = [
          order.id,
          order.buyerName,
          order.buyerCity,
          ...(order.items || []).map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      });

      ordersTableBody.replaceChildren();
      if (ordersEmptyNote) ordersEmptyNote.hidden = filteredOrders.length > 0;

      for (const order of filteredOrders) {
        const tr = document.createElement('tr');

        const idCell = document.createElement('th');
        idCell.scope = 'row';
        idCell.textContent = order.id;

        const dateCell = document.createElement('td');
        dateCell.textContent = formatDateTime(order.createdAt);

        const buyerCell = document.createElement('td');
        buyerCell.textContent = `${order.buyerName} (${order.buyerCity})`;

        const itemsCell = document.createElement('td');
        itemsCell.textContent = (order.items || [])
          .map((i) => `${i.name} ×${i.qty}`)
          .join(', ');

        const payCell = document.createElement('td');
        payCell.textContent = order.paymentMethod || '-';

        const totalCell = document.createElement('td');
        totalCell.textContent = formatIDR(order.grandTotal);

        const statusCell = document.createElement('td');
        const select = document.createElement('select');
        select.className = 'status-select';
        select.setAttribute('aria-label', `Status pesanan ${order.id}`);
        for (const st of ['Baru', 'Diproses', 'Dikirim', 'Selesai']) {
          const opt = document.createElement('option');
          opt.value = st;
          opt.textContent = st;
          opt.selected = order.status === st;
          select.append(opt);
        }
        select.addEventListener('change', () => {
          const allOrders = getOrders();
          const target = allOrders.find((o) => o.id === order.id);
          if (target) {
            target.status = select.value;
            saveOrders(allOrders);
            if (adminFeedback) {
              adminFeedback.textContent = `Status pesanan ${order.id} diperbarui menjadi "${select.value}".`;
            }
            renderAdminDashboard();
          }
        });
        statusCell.append(select);

        const actionCell = document.createElement('td');
        const detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.className = 'table-action-btn';
        detailBtn.textContent = 'Detail';
        detailBtn.setAttribute('aria-label', `Lihat detail pesanan ${order.id}`);
        detailBtn.addEventListener('click', () => openOrderDetail(order));
        actionCell.append(detailBtn);

        tr.append(idCell, dateCell, buyerCell, itemsCell, payCell, totalCell, statusCell, actionCell);
        ordersTableBody.append(tr);
      }
    }

    if (inventoryTableBody) {
      inventoryTableBody.replaceChildren();
      for (const product of CATALOG) {
        const currentStock = Number.isFinite(inventory[product.id])
          ? inventory[product.id]
          : product.defaultStock;
        const soldCount = productStats[product.id]?.units || 0;
        const remaining = Math.max(0, currentStock - soldCount);

        const tr = document.createElement('tr');
        const nameTh = document.createElement('th');
        nameTh.scope = 'row';
        nameTh.textContent = product.name;

        const priceTd = document.createElement('td');
        priceTd.textContent = formatIDR(product.price);

        const stockTd = document.createElement('td');
        stockTd.textContent = `${remaining} bungkus`;

        const restockTd = document.createElement('td');
        const restockBtn = document.createElement('button');
        restockBtn.type = 'button';
        restockBtn.className = 'table-action-btn';
        restockBtn.textContent = '+20 Stok';
        restockBtn.setAttribute('aria-label', `Tambah 20 stok ${product.name}`);
        restockBtn.addEventListener('click', () => {
          const inv = getInventory();
          const base = Number.isFinite(inv[product.id]) ? inv[product.id] : product.defaultStock;
          inv[product.id] = base + 20;
          saveInventory(inv);
          if (adminFeedback) {
            adminFeedback.textContent = `Stok ${product.name} ditambah 20 bungkus.`;
          }
          renderAdminDashboard();
        });
        restockTd.append(restockBtn);

        tr.append(nameTh, priceTd, stockTd, restockTd);
        inventoryTableBody.append(tr);
      }
    }

    if (inquiriesList) {
      inquiriesList.replaceChildren();
      if (inquiriesEmptyNote) inquiriesEmptyNote.hidden = inquiries.length > 0;

      for (const inq of inquiries) {
        const li = document.createElement('li');
        li.className = 'inquiry-item';

        const head = document.createElement('div');
        head.className = 'inquiry-item-head';
        const title = document.createElement('span');
        title.className = 'inquiry-item-title';
        title.textContent = `${inq.organization || inq.name} (${inq.city})`;
        const statusPill = document.createElement('span');
        statusPill.className = 'inquiry-status-pill';
        statusPill.textContent = inq.status || 'Menunggu';
        head.append(title, statusPill);

        const meta = document.createElement('p');
        meta.className = 'inquiry-item-meta';
        meta.textContent = `${inq.name} · ${inq.email} · Fokus: ${inq.portfolio}`;

        const notes = document.createElement('p');
        notes.textContent = inq.notes || 'Tidak ada catatan tambahan.';

        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'table-action-btn';
        actionBtn.style.alignSelf = 'flex-start';
        actionBtn.textContent =
          inq.status === 'Dihubungi' ? 'Tandai Menunggu' : 'Tandai Sudah Dihubungi';
        actionBtn.addEventListener('click', () => {
          const allInq = getInquiries();
          const target = allInq.find((item) => item.id === inq.id);
          if (target) {
            target.status = target.status === 'Dihubungi' ? 'Menunggu' : 'Dihubungi';
            saveInquiries(allInq);
            renderAdminDashboard();
          }
        });

        li.append(head, meta, notes, actionBtn);
        inquiriesList.append(li);
      }
    }

    // 7. Buyer Feedback (Kritik & Saran) Panel in Admin
    if (adminFeedbackListEl) {
      const fbList = getFeedbackList();
      adminFeedbackListEl.replaceChildren();
      if (adminFeedbackEmpty) adminFeedbackEmpty.hidden = fbList.length > 0;
      if (adminFeedbackCount) adminFeedbackCount.textContent = `${fbList.length} masukan tercatat`;

      for (const fb of fbList) {
        const li = document.createElement('li');
        li.className = 'inquiry-item';

        const head = document.createElement('div');
        head.className = 'inquiry-item-head';
        const title = document.createElement('span');
        title.className = 'inquiry-item-title';
        title.textContent = `${fb.name} · ${fb.category} (${fb.rating} ★)`;
        const statusPill = document.createElement('span');
        statusPill.className = 'inquiry-status-pill';
        statusPill.textContent = fb.status || 'Baru';
        head.append(title, statusPill);

        const meta = document.createElement('p');
        meta.className = 'inquiry-item-meta';
        meta.textContent = formatDateTime(fb.createdAt);

        const msg = document.createElement('p');
        msg.textContent = fb.message;

        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'table-action-btn';
        actionBtn.style.alignSelf = 'flex-start';
        actionBtn.textContent = fb.status === 'Ditinjau' ? 'Tandai Baru' : 'Tandai Sudah Ditinjau';
        actionBtn.addEventListener('click', () => {
          const allFb = getFeedbackList();
          const target = allFb.find((entry) => entry.id === fb.id);
          if (target) {
            target.status = target.status === 'Ditinjau' ? 'Baru' : 'Ditinjau';
            saveFeedbackList(allFb);
            renderAdminDashboard();
          }
        });

        li.append(head, meta, msg, actionBtn);
        adminFeedbackListEl.append(li);
      }
    }
  }

  ordersSearchForm?.addEventListener('submit', (e) => e.preventDefault());
  ordersSearchInput?.addEventListener('input', renderAdminDashboard);
  ordersStatusFilter?.addEventListener('change', renderAdminDashboard);

  exportCsvBtn?.addEventListener('click', () => {
    const orders = getOrders();
    const header = ['ID Pesanan', 'Tanggal', 'Pembeli', 'Kota', 'Produk', 'Total Bungkus', 'Pembayaran', 'Total (IDR)', 'Status'];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      header.map(escapeCsv).join(','),
      ...orders.map((o) =>
        [
          o.id,
          o.createdAt,
          o.buyerName,
          o.buyerCity,
          (o.items || []).map((i) => `${i.name} x${i.qty}`).join('; '),
          o.totalQty,
          o.paymentMethod,
          o.grandTotal,
          o.status,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-penjualan-sampoerna.csv';
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    if (adminFeedback) {
      adminFeedback.textContent = `Laporan CSV berisi ${orders.length} pesanan berhasil diunduh.`;
    }
  });

  resetDemoDataBtn?.addEventListener('click', () => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(SEED_INQUIRIES));
      const inv = {};
      CATALOG.forEach((p) => {
        inv[p.id] = p.defaultStock;
      });
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inv));
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(SEED_FEEDBACK));
    } catch {
      // Ignore storage errors
    }
    if (adminFeedback) {
      adminFeedback.textContent = 'Data penjualan, stok, dan kritik saran diatur ulang ke contoh awal.';
    }
    renderBuyerFeedbackList();
    renderAdminDashboard();
  });

  // Initial UI render
  renderCartUI();
  renderBuyerFeedbackList();
  renderAdminDashboard();
})();
