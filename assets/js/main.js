// Premium interactions, page routing, and animation logic
(function () {
  function mountShell(activeKey) {
    const navTarget = document.getElementById('navbar');
    const footerTarget = document.getElementById('footer');

    if (navTarget) navTarget.innerHTML = window.UI.renderNavbar(activeKey);
    if (footerTarget) footerTarget.innerHTML = window.UI.renderFooter();

    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }

    const nav = document.getElementById('topNav');
    if (nav) {
      const onScroll = function () {
        nav.classList.toggle('scrolled', window.scrollY > 14);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  function initRevealAnimation() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    items.forEach((item) => observer.observe(item));
  }

  function initRippleEffect() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('.ripple-target');
      if (!button) return;

      const ripple = document.createElement('span');
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 620);
    });
  }

  function initPageTransitions() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      const isInternal = href && !href.startsWith('http') && !href.startsWith('#');
      if (!isInternal) return;

      event.preventDefault();
      document.body.classList.add('page-leave');
      setTimeout(() => {
        window.location.href = href;
      }, 180);
    });
  }

  function initTiltCards() {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 7;
        const rotateX = ((y / rect.height) - 0.5) * -7;
        card.style.transform = `translateY(-8px) scale(1.03) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  function renderFeaturedProducts() {
    const grid = document.getElementById('featuredProducts');
    if (!grid) return;

    grid.innerHTML = window.UI.skeletonCards(3);
    setTimeout(() => {
      grid.innerHTML = window.PRODUCTS.slice(0, 3).map((p) => window.UI.productCard(p)).join('');
      initRevealAnimation();
      initTiltCards();
    }, 380);
  }

  function renderAllProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    grid.innerHTML = window.UI.skeletonCards(6);
    setTimeout(() => {
      grid.innerHTML = window.PRODUCTS.map((p) => window.UI.productCard(p)).join('');
      initRevealAnimation();
      initTiltCards();
    }, 420);
  }

  function initReactionFloat() {
    const tray = document.getElementById('reactionTray');
    if (!tray) return;

    const map = { heart: '&#10084;', fire: '&#128293;', like: '&#128077;' };
    tray.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-reaction]');
      if (!btn) return;

      const token = btn.dataset.reaction;
      const float = document.createElement('span');
      float.className = 'reaction-float';
      float.innerHTML = map[token] || '&#10084;';
      float.style.left = `${Math.random() * 70 + 10}%`;
      tray.parentElement.appendChild(float);
      setTimeout(() => float.remove(), 900);
    });
  }

  function initChatAutoScroll() {
    const box = document.getElementById('chatMessages');
    if (!box) return;

    setTimeout(() => {
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }, 250);
  }

  function renderLiveWidgets() {
    const video = document.getElementById('videoWidget');
    const chat = document.getElementById('chatWidget');
    const reactions = document.getElementById('reactionWidget');
    const spot = document.getElementById('liveProductSpotlight');

    if (video) video.innerHTML = window.UI.videoContainer();
    if (chat) chat.innerHTML = window.UI.liveChatBox();
    if (reactions) reactions.innerHTML = window.UI.reactionButtons();
    if (spot) {
      const featured = window.PRODUCTS[0];
      spot.innerHTML = `
        <div class="soft-card reveal mt-5 overflow-hidden">
          <img src="${featured.image}" alt="${featured.name}" class="h-44 w-full object-cover" />
          <div class="space-y-3 p-4">
            <div>
              <p class="text-xs uppercase tracking-[0.12em] text-indigo-200">Current Spotlight</p>
              <h3 class="text-xl font-semibold text-white">${featured.name}</h3>
              <p class="text-sm text-slate-300">$${featured.price}</p>
            </div>
            <a href="product-details.html?id=${featured.id}" class="gradient-btn ripple-target inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold">Buy Now</a>
          </div>
        </div>
      `;
    }

    initRevealAnimation();
    initReactionFloat();
    initChatAutoScroll();
  }

  function renderProductDetail() {
    const image = document.getElementById('detailImage');
    const title = document.getElementById('detailTitle');
    const price = document.getElementById('detailPrice');
    const description = document.getElementById('detailDescription');
    const buyBtn = document.getElementById('buyNowBtn');

    if (!image || !title || !price || !description || !buyBtn) return;

    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('id')) || 1;
    const product = window.PRODUCTS.find((item) => item.id === id) || window.PRODUCTS[0];

    image.src = product.image;
    image.alt = product.name;
    title.textContent = product.name;
    price.textContent = `$${product.price}`;
    description.textContent = product.description;
    buyBtn.href = 'live.html';
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.body.classList.add('page-ready');

    const page = document.body.dataset.page;

    if (page === 'home') {
      mountShell('home');
      renderFeaturedProducts();
    }

    if (page === 'live') {
      mountShell('live');
      renderLiveWidgets();
    }

    if (page === 'products') {
      mountShell('products');
      renderAllProducts();
    }

    if (page === 'product-detail') {
      mountShell('products');
      renderProductDetail();
      initRevealAnimation();
    }

    initRippleEffect();
    initPageTransitions();
    initRevealAnimation();
  });
})();