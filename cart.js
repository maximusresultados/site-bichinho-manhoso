// ============================================================
// BICHINHO MANHOSO — Cart Manager
// ============================================================
const Cart = (() => {
  const STORAGE_KEY = 'bm_cart';

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function add(product) {
    const items = getItems();
    const existing = items.find(i => i.name === product.name);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...product, qty: 1 });
    }
    saveItems(items);
    updateUI();
    showToast(`"${product.name.substring(0, 30)}..." adicionado! 🐾`);
  }

  function remove(name) {
    const items = getItems().filter(i => i.name !== name);
    saveItems(items);
    updateUI();
    renderDrawer();
  }

  function changeQty(name, delta) {
    const items = getItems();
    const item = items.find(i => i.name === name);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        return remove(name);
      }
    }
    saveItems(items);
    updateUI();
    renderDrawer();
  }

  function getCount() {
    return getItems().reduce((sum, i) => sum + i.qty, 0);
  }

  function getTotal() {
    return getItems().reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function clear() {
    saveItems([]);
    updateUI();
    renderDrawer();
  }

  // ─── UI ──────────────────────────────────────────────────
  function updateUI() {
    const count = getCount();
    document.querySelectorAll('.cart-count-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function renderDrawer() {
    const items = getItems();
    const total = getTotal();
    const body = document.getElementById('cart-drawer-body');
    const totalEl = document.getElementById('cart-drawer-total');
    if (!body) return;

    if (items.length === 0) {
      body.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full gap-4 text-slate-400 py-16">
          <span class="material-symbols-outlined text-6xl">shopping_cart</span>
          <p class="text-sm font-medium">Seu carrinho está vazio</p>
          <button onclick="Cart.closeDrawer()" class="text-[var(--primary-color)] text-sm font-bold hover:underline">
            Continuar comprando →
          </button>
        </div>`;
    } else {
      body.innerHTML = items.map(item => `
        <div class="flex gap-3 py-4 border-b border-slate-100 dark:border-slate-800 items-center">
          <img src="${item.img}" alt="${item.name}" class="w-16 h-16 object-contain rounded-lg bg-slate-50 flex-shrink-0" onerror="this.style.display='none'">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-slate-700 dark:text-slate-200 line-clamp-2 leading-tight">${item.name}</p>
            <p class="text-[var(--primary-color)] font-black text-sm mt-1">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
            <div class="flex items-center gap-2 mt-2">
              <button onclick="Cart.changeQty('${item.name.replace(/'/g, "\\'")}', -1)"
                class="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-[var(--primary-color)] hover:text-white transition-colors font-bold text-lg leading-none">−</button>
              <span class="font-bold text-slate-800 dark:text-white w-5 text-center">${item.qty}</span>
              <button onclick="Cart.changeQty('${item.name.replace(/'/g, "\\'")}', 1)"
                class="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-[var(--primary-color)] hover:text-white transition-colors font-bold text-lg leading-none">+</button>
            </div>
          </div>
          <button onclick="Cart.remove('${item.name.replace(/'/g, "\\'")}')"
            class="text-slate-300 hover:text-red-500 transition-colors flex-shrink-0 ml-1">
            <span class="material-symbols-outlined text-xl">close</span>
          </button>
        </div>
      `).join('');
    }

    if (totalEl) {
      totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
  }

  function openDrawer() {
    renderDrawer();
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) {
      drawer.classList.remove('translate-x-full');
      drawer.classList.add('translate-x-0');
    }
    if (overlay) {
      overlay.classList.remove('opacity-0', 'pointer-events-none');
      overlay.classList.add('opacity-100');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) {
      drawer.classList.remove('translate-x-0');
      drawer.classList.add('translate-x-full');
    }
    if (overlay) {
      overlay.classList.remove('opacity-100');
      overlay.classList.add('opacity-0', 'pointer-events-none');
    }
    document.body.style.overflow = '';
  }

  function checkout() {
    if (getCount() === 0) {
      showToast('Seu carrinho está vazio!', 'error');
      return;
    }
    showToast('✅ Pedido realizado com sucesso! Em breve você receberá a confirmação.', 'success');
    setTimeout(() => {
      clear();
      closeDrawer();
    }, 1500);
  }

  // ─── Toast ────────────────────────────────────────────────
  function showToast(message, type = 'info') {
    const existing = document.getElementById('bm-toast');
    if (existing) existing.remove();

    const colors = {
      info: 'bg-slate-800',
      success: 'bg-green-600',
      error: 'bg-red-500',
    };
    const toast = document.createElement('div');
    toast.id = 'bm-toast';
    toast.className = `fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] ${colors[type]} text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-xl transition-all duration-300 opacity-0 max-w-sm text-center`;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.replace('opacity-0', 'opacity-100'));
    setTimeout(() => {
      toast.classList.replace('opacity-100', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // ─── Init ─────────────────────────────────────────────────
  function init() {
    // Inject drawer HTML
    const drawerHTML = `
      <div id="cart-overlay" class="fixed inset-0 bg-black/50 z-[90] opacity-0 pointer-events-none transition-opacity duration-300"
           onclick="Cart.closeDrawer()"></div>
      <aside id="cart-drawer"
             class="fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-slate-900 z-[100] shadow-2xl flex flex-col translate-x-full transition-transform duration-300">
        <div class="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <h2 class="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
            <span class="material-symbols-outlined text-[var(--primary-color)]">shopping_cart</span>
            Meu Carrinho
          </h2>
          <button onclick="Cart.closeDrawer()" class="text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div id="cart-drawer-body" class="flex-1 overflow-y-auto px-6"></div>
        <div class="px-6 py-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div class="flex justify-between items-center">
            <span class="font-semibold text-slate-600 dark:text-slate-300">Total</span>
            <span id="cart-drawer-total" class="text-2xl font-black text-[var(--primary-color)]">R$ 0,00</span>
          </div>
          <button onclick="Cart.checkout()"
            class="w-full bg-[var(--primary-color)] hover:brightness-110 text-white font-extrabold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg">
            <span class="material-symbols-outlined">lock</span>
            Finalizar Compra
          </button>
          <p class="text-center text-xs text-slate-400">🔒 Pagamento 100% seguro</p>
        </div>
      </aside>`;

    document.body.insertAdjacentHTML('beforeend', drawerHTML);
    updateUI();
  }

  return { add, remove, changeQty, getItems, getCount, getTotal, clear, openDrawer, closeDrawer, checkout, init, updateUI, showToast };
})();
