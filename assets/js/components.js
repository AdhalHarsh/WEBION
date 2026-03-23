// Reusable premium UI components shared across pages
(function () {
  function renderNavbar(active) {
    const links = [
      { key: 'home', label: 'Home', href: 'index.html' },
      { key: 'live', label: 'Live', href: 'live.html' },
      { key: 'products', label: 'Products', href: 'products.html' },
      { key: 'login', label: 'Login', href: '#' }
    ];

    return `
      <header id="topNav" class="premium-nav sticky top-0 z-50">
        <nav class="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="index.html" class="group flex items-center gap-3 transition hover:opacity-90">
            <span class="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold text-white">AR</span>
            <div>
              <p class="text-[11px] font-semibold tracking-[0.18em] text-indigo-200">LIVE COMMERCE</p>
              <p class="display-font text-xl font-semibold text-white">Webion</p>
            </div>
          </a>

          <button id="menuToggle" class="rounded-xl border border-white/20 bg-white/5 p-2 text-slate-200 lg:hidden" aria-label="Open menu">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm1 4a1 1 0 100 2h12a1 1 0 100-2H4z" clip-rule="evenodd" /></svg>
          </button>

          <ul id="menu" class="hidden items-center gap-1 lg:flex">
            ${links
              .map(
                (link) => `
              <li>
                <a href="${link.href}" class="nav-link rounded-xl px-4 py-2 text-sm font-medium transition hover:text-white ${active === link.key ? 'active text-white' : 'text-slate-300'}">${link.label}</a>
              </li>`
              )
              .join('')}
          </ul>
        </nav>

        <div id="mobileMenu" class="mx-auto hidden max-w-7xl px-5 pb-4 lg:hidden">
          <ul class="space-y-2 rounded-2xl border border-white/15 bg-slate-900/90 p-3 backdrop-blur">
            ${links
              .map(
                (link) => `
              <li>
                <a href="${link.href}" class="block rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active === link.key ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'
                }">${link.label}</a>
              </li>`
              )
              .join('')}
          </ul>
        </div>
      </header>
    `;
  }

  function renderFooter() {
    return `
      <footer class="mt-16 border-t border-white/10 bg-black/20">
        <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-8 text-sm text-slate-300 lg:flex-row lg:px-8">
          <p>(c) 2026 Webion AR Commerce Platform.</p>
          <p>Premium Frontend Foundation - Phase 1 Upgrade.</p>
        </div>
      </footer>
    `;
  }

  function productCard(product) {
    return `
      <article class="product-card reveal group soft-card overflow-hidden" data-tilt>
        <div class="relative aspect-[4/3] overflow-hidden">
          <img src="${product.image}" alt="${product.name}" class="product-image h-full w-full object-cover" />
          <div class="quick-actions absolute inset-x-3 bottom-3 flex gap-2">
            <a href="product-details.html?id=${product.id}" class="gradient-btn ripple-target flex-1 rounded-xl px-3 py-2 text-center text-xs font-semibold">View</a>
            <button class="rounded-xl border border-white/25 bg-black/30 px-3 py-2 text-xs font-semibold text-white transition hover:bg-black/45">Try AR</button>
          </div>
        </div>
        <div class="space-y-3 p-5">
          <div>
            <h3 class="text-lg font-semibold text-white">${product.name}</h3>
            <p class="mt-1 text-sm text-slate-300">$${product.price}</p>
          </div>
        </div>
      </article>
    `;
  }

  function liveChatBox() {
    const rows = (window.STATIC_CHAT || [])
      .map(
        (entry, index) => `
      <div class="chat-bubble ${index % 2 ? 'ml-4' : ''} p-3">
        <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-200">${entry.user}</p>
        <p class="mt-1 text-sm text-slate-100">${entry.message}</p>
      </div>`
      )
      .join('');

    return `
      <section class="soft-card reveal flex h-[470px] flex-col p-4">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-white">Live Chat</h3>
          <span class="rounded-full border border-emerald-300/40 bg-emerald-400/20 px-2 py-1 text-xs font-semibold text-emerald-200">LIVE</span>
        </div>
        <div id="chatMessages" class="chat-scroll flex-1 space-y-3 overflow-y-auto pr-1">${rows}</div>
        <div class="mt-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-slate-400">Message input (coming soon)</div>
      </section>
    `;
  }

  function videoContainer() {
    return `
      <div class="video-shell reveal glass-card overflow-hidden p-3">
        <div class="aspect-video overflow-hidden rounded-2xl">
          <iframe
            class="h-full w-full"
            src="https://www.youtube.com/embed/jfKfPfyJRdk"
            title="Live Shopping Placeholder"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 px-2 pb-2">
          <div>
            <p class="text-xs uppercase tracking-[0.15em] text-indigo-200">Now Streaming</p>
            <h1 class="text-2xl font-semibold text-white">Immersive Product Showcase</h1>
          </div>
          <a href="products.html" class="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10">See Products</a>
        </div>
      </div>
    `;
  }

  function reactionButtons() {
    return `
      <div class="soft-card reveal relative mt-5 p-4">
        <p class="text-sm font-semibold text-white">Live Reactions</p>
        <div id="reactionTray" class="mt-3 flex gap-3">
          <button data-reaction="heart" class="ripple-target rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Heart</button>
          <button data-reaction="fire" class="ripple-target rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Fire</button>
          <button data-reaction="like" class="ripple-target rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Like</button>
        </div>
      </div>
    `;
  }

  function skeletonCards(count) {
    return Array.from({ length: count })
      .map(
        () => `
      <article class="skeleton p-4">
        <div class="h-48 rounded-xl bg-white/10"></div>
        <div class="mt-4 h-5 w-2/3 rounded bg-white/10"></div>
        <div class="mt-2 h-4 w-1/3 rounded bg-white/10"></div>
        <div class="mt-4 h-9 w-24 rounded-xl bg-white/10"></div>
      </article>`
      )
      .join('');
  }

  window.UI = {
    renderNavbar,
    renderFooter,
    productCard,
    videoContainer,
    liveChatBox,
    reactionButtons,
    skeletonCards
  };
})();