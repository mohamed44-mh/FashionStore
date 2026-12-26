// Classe ES6 (POO) pour gérer le panier
class Cart {
  constructor() { this.items = readData(KEYS.cart); }
  save() { saveData(KEYS.cart, this.items); }
  add(id) {
    const found = this.items.find((x) => x.id === id);
    if (found) found.qty++; else this.items.push({ id, qty: 1 });
    this.save();
  }
  update(id, delta) {
    const found = this.items.find((x) => x.id === id);
    if (!found) return;
    found.qty += delta;
    if (found.qty <= 0) this.remove(id); else this.save();
  }
  remove(id) { this.items = this.items.filter((x) => x.id !== id); this.save(); }
  clear() { this.items = []; this.save(); }
  count() { return this.items.reduce((s, x) => s + x.qty, 0); }
  total(list) {
    return this.items.reduce((s, x) => {
      const p = list.find((item) => item.id === x.id);
      return s + (p ? p.price * x.qty : 0);
    }, 0);
  }
}

const cart = new Cart();
let products = [];
let activeId = null;
let toastTimer;

const session = readData(KEYS.session, null);
const isAdmin = session && session.role === 'admin';
const name = session ? session.fullName : '';
qs('#userNameText').textContent = name || 'Invité';
qs('#welcomeHeading').textContent = name ? `Bonjour, ${name} !` : 'Catalogue FashionStore';
qs('#year').textContent = new Date().getFullYear();
if (isAdmin) qs('a[href="my-products.html"]').textContent = 'Gérer produits';

qs('#logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(KEYS.session);
  window.location.href = 'index.html';
});

const showToast = (text) => {
  const toast = qs('#toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
};

// fetch() + async/await + try/catch
const loadProducts = async () => {
  const base = await loadBaseProducts();
  products = readData(KEYS.custom).concat(base);
  renderProducts();
};

const mkBtn = (cls, text, attr, val, id) => {
  const b = el('button', cls, text);
  b.type = 'button';
  b.dataset[attr] = val;
  b.dataset.id = id;
  return b;
};

// DOM : createElement + appendChild
const createCard = (p) => {
  const out = p.status === 'unavailable';
  const card = el('article', 'product-card');
  const media = el('div', 'product-media');
  const img = el('img');
  img.src = p.image || DEFAULT_IMG;
  img.alt = p.name;
  img.onerror = () => { img.src = DEFAULT_IMG; };
  media.appendChild(img);
  if (p.isCustom) media.appendChild(el('span', 'new-badge', 'Ajouté'));
  if (out) media.appendChild(el('span', 'stock-badge', 'Rupture'));

  const top = el('div', 'product-top');
  top.appendChild(el('span', 'product-category', p.category));
  top.appendChild(el('span', 'product-price', formatPrice(p.price)));

  const btnAdd = mkBtn('btn-card-add', out ? 'Indisponible' : 'Ajouter', 'action', 'add', p.id);
  btnAdd.disabled = out;
  const actions = el('div', 'product-actions');
  actions.appendChild(mkBtn('btn-card-outline', 'Voir détails', 'action', 'details', p.id));
  actions.appendChild(btnAdd);

  const body = el('div', 'product-body');
  body.appendChild(top);
  body.appendChild(el('h3', 'product-title', p.name));
  body.appendChild(el('p', 'product-desc', p.shortDescription));
  body.appendChild(actions);
  card.appendChild(media);
  card.appendChild(body);
  return card;
};

// Tableaux : filter + sort + map
const renderProducts = () => {
  const q = qs('#searchInput').value.trim().toLowerCase();
  const cat = qs('#categoryFilter').value;
  const price = qs('#priceFilter').value;
  const sort = qs('#sortSelect').value;

  const list = products
    .filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q)) &&
      (cat === 'all' || p.category === cat) &&
      (price === 'all' || (price === '0-250' && p.price < 250) || (price === '250-500' && p.price >= 250 && p.price <= 500) || (price === '500+' && p.price > 500))
    )
    .sort((a, b) => (sort === 'asc' ? a.price - b.price : sort === 'desc' ? b.price - a.price : 0));

  qs('#resetFiltersBtn').hidden = !(q || cat !== 'all' || price !== 'all' || sort !== 'default');
  qs('#emptyState').hidden = list.length > 0;
  const grid = qs('#productsGrid');
  grid.innerHTML = '';
  list.map(createCard).forEach((card) => grid.appendChild(card));
};

const renderCart = () => {
  qs('#cartCountBadge').textContent = cart.count();
  qs('#cartTotal').textContent = formatPrice(cart.total(products));
  const box = qs('#cartItems');
  box.innerHTML = '';
  if (!cart.items.length) return box.appendChild(el('p', 'cart-empty', 'Votre panier est vide.'));

  cart.items.forEach((item) => {
    const p = products.find((x) => x.id === item.id);
    if (!p) return;
    const row = el('div', 'cart-item');
    const img = el('img');
    img.src = p.image || DEFAULT_IMG;
    img.alt = p.name;

    const qty = el('div', 'qty-controls');
    qty.appendChild(mkBtn('qty-btn', '-', 'cart', 'dec', p.id));
    qty.appendChild(el('span', 'qty-value', item.qty));
    qty.appendChild(mkBtn('qty-btn', '+', 'cart', 'inc', p.id));

    const info = el('div');
    info.appendChild(el('h3', '', p.name));
    info.appendChild(el('p', 'cart-item-price', formatPrice(p.price)));
    info.appendChild(qty);

    row.appendChild(img);
    row.appendChild(info);
    row.appendChild(mkBtn('remove-btn', 'Retirer', 'cart', 'remove', p.id));
    box.appendChild(row);
  });
};

const openModal = (id) => {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  activeId = p.id;
  qs('#modalImg').src = p.image || DEFAULT_IMG;
  qs('#modalCategory').textContent = p.category;
  qs('#modalTitle').textContent = p.name;
  qs('#modalSeller').hidden = !p.ownerName;
  qs('#modalSeller').textContent = p.ownerName ? `Publié par : ${p.ownerName}` : '';
  qs('#modalPrice').textContent = formatPrice(p.price);
  qs('#modalDesc').textContent = p.description || p.shortDescription;
  const sizes = qs('#modalSizes');
  sizes.innerHTML = '';
  (p.sizes || ['Taille unique']).forEach((s) => sizes.appendChild(el('span', 'size-chip', s)));
  const out = p.status === 'unavailable';
  qs('#modalAddCartBtn').disabled = out;
  qs('#modalAddCartBtn').textContent = out ? 'Indisponible' : 'Ajouter au panier';
  qs('#productModal').hidden = false;
};

const addProduct = (id) => {
  const p = products.find((x) => x.id === id);
  if (!p || p.status === 'unavailable') return showToast('Produit indisponible');
  cart.add(id);
  renderCart();
  showToast('Produit ajouté au panier');
};

const resetFilters = () => {
  qs('#searchInput').value = '';
  qs('#categoryFilter').value = 'all';
  qs('#priceFilter').value = 'all';
  qs('#sortSelect').value = 'default';
  renderProducts();
};

// Événements + Debounce + Délégation
qs('#searchInput').addEventListener('input', debounce(renderProducts));
['#categoryFilter', '#priceFilter', '#sortSelect'].forEach((s) => qs(s).addEventListener('change', renderProducts));
qs('#resetFiltersBtn').addEventListener('click', resetFilters);
qs('#emptyResetBtn').addEventListener('click', resetFilters);

qs('#productsGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === 'add') addProduct(id); else openModal(id);
});

qs('#cartItems').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-cart]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.cart === 'inc') cart.update(id, 1);
  if (btn.dataset.cart === 'dec') cart.update(id, -1);
  if (btn.dataset.cart === 'remove') cart.remove(id);
  renderCart();
});

qs('#modalCloseBtn').addEventListener('click', () => { qs('#productModal').hidden = true; });
qs('#productModal').addEventListener('click', (e) => { if (e.target === qs('#productModal')) qs('#productModal').hidden = true; });
qs('#modalAddCartBtn').addEventListener('click', () => { if (activeId) addProduct(activeId); });
qs('#cartToggleBtn').addEventListener('click', () => { renderCart(); qs('#cartDrawer').hidden = false; });
qs('#cartCloseBtn').addEventListener('click', () => { qs('#cartDrawer').hidden = true; });
qs('#cartDrawer').addEventListener('click', (e) => { if (e.target === qs('#cartDrawer')) qs('#cartDrawer').hidden = true; });
qs('#clearCartBtn').addEventListener('click', () => { cart.clear(); renderCart(); showToast('Panier vidé'); });
qs('#checkoutBtn').addEventListener('click', () => {
  if (!cart.count()) return showToast('Votre panier est vide');
  cart.clear();
  renderCart();
  qs('#cartDrawer').hidden = true;
  showToast('Commande validée !');
});
qs('#menuBtn').addEventListener('click', () => qs('#menuBtn').setAttribute('aria-expanded', qs('#nav').classList.toggle('open')));

renderCart();
loadProducts();
