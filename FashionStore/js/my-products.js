// Classe ES6 (POO) représentant un produit
class Product {
  constructor(id, name, category, price, desc, image, ownerId, ownerName, status = 'available', sizes = null) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.price = price;
    this.shortDescription = desc;
    this.description = desc;
    this.image = image || DEFAULT_IMG;
    this.status = status;
    this.sizes = sizes || (category === 'Accessoires' ? ['Taille unique'] : ['S', 'M', 'L']);
    this.isCustom = true;
    this.ownerId = ownerId;
    this.ownerName = ownerName;
  }
}

const session = readData(KEYS.session, null);
const isAdmin = session && session.role === 'admin';
const userId = session ? String(session.id || session.email) : null;
const userName = session ? session.fullName : 'Invité';
const modal = qs('#productFormModal');
const form = qs('#productForm');
let baseProducts = [];
let uploadedImg = '';
let toastTimer;

qs('#userNameText').textContent = userName;
qs('#year').textContent = new Date().getFullYear();
if (isAdmin) {
  qs('a[href="my-products.html"]').textContent = 'Gérer produits';
  qs('.welcome-kicker').textContent = 'Espace Admin';
  qs('h1').textContent = 'Tous les produits';
  qs('.welcome-sub').textContent = 'Gérez, modifiez ou supprimez tous les produits de la plateforme.';
  qs('.stat-card span').textContent = 'Total des produits';
}
qs('#logoutBtn').addEventListener('click', () => { localStorage.removeItem(KEYS.session); window.location.href = 'index.html'; });
qs('#menuBtn').addEventListener('click', () => qs('#menuBtn').setAttribute('aria-expanded', qs('#nav').classList.toggle('open')));

const showToast = (text) => {
  const toast = qs('#toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
};

// Promise explicite pour lire une image
const readImage = (file) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.readAsDataURL(file);
});

const getManagedProducts = () => {
  const custom = readData(KEYS.custom);
  return isAdmin ? custom.concat(baseProducts) : custom.filter((p) => String(p.ownerId) === userId);
};

// Trouve où est stocké un produit (produits ajoutés ou catalogue de base pour l'admin)
const findSource = (id) => {
  const custom = readData(KEYS.custom);
  const foundCustom = custom.find((p) => p.id === id && (isAdmin || String(p.ownerId) === userId));
  if (foundCustom) return { key: KEYS.custom, list: custom, item: foundCustom };
  if (isAdmin) {
    const foundBase = baseProducts.find((p) => p.id === id);
    if (foundBase) return { key: KEYS.products, list: baseProducts, item: foundBase };
  }
  return null;
};

const mkBtn = (cls, text, action, id) => {
  const b = el('button', cls, text);
  b.type = 'button';
  b.dataset.action = action;
  b.dataset.id = id;
  return b;
};

// DOM : createElement + appendChild
const createRow = (p) => {
  const isOut = p.status === 'unavailable';
  const row = el('article', 'manage-item');
  const img = el('img', 'manage-item-img');
  img.src = p.image || DEFAULT_IMG;
  img.alt = p.name;
  img.onerror = () => { img.src = DEFAULT_IMG; };

  const meta = el('div', 'manage-meta');
  meta.appendChild(el('span', 'product-category', p.category));
  if (isAdmin) meta.appendChild(el('span', 'product-category', p.ownerName ? `Par : ${p.ownerName}` : 'Catalogue'));
  meta.appendChild(el('span', 'manage-price', formatPrice(p.price)));
  meta.appendChild(el('span', `status-pill ${isOut ? 'unavailable' : 'available'}`, isOut ? 'En rupture' : 'Disponible'));

  const info = el('div', 'manage-item-info');
  info.appendChild(el('h3', '', p.name));
  info.appendChild(meta);
  info.appendChild(el('p', 'manage-desc', p.shortDescription));

  const actions = el('div', 'manage-actions');
  actions.appendChild(mkBtn('btn-action', 'Modifier', 'edit', p.id));
  actions.appendChild(mkBtn('btn-action status', isOut ? 'Rendre dispo' : 'Mettre rupture', 'toggle', p.id));
  actions.appendChild(mkBtn('btn-action delete', 'Supprimer', 'delete', p.id));

  row.appendChild(img);
  row.appendChild(info);
  row.appendChild(actions);
  return row;
};

const render = () => {
  const mine = getManagedProducts();
  const avail = mine.filter((p) => p.status !== 'unavailable').length;
  qs('#statTotal').textContent = mine.length;
  qs('#statAvailable').textContent = avail;
  qs('#statUnavailable').textContent = mine.length - avail;

  const q = qs('#searchInput').value.trim().toLowerCase();
  const cat = qs('#categoryFilter').value;
  const st = qs('#statusFilter').value;
  const list = mine.filter((p) =>
    (!q || p.name.toLowerCase().includes(q) || p.shortDescription.toLowerCase().includes(q)) &&
    (cat === 'all' || p.category === cat) &&
    (st === 'all' || (p.status === 'unavailable' ? 'unavailable' : 'available') === st)
  );

  const box = qs('#myProductsList');
  box.innerHTML = '';
  qs('#emptyState').hidden = list.length > 0;
  qs('#emptyMessage').textContent = mine.length ? 'Aucun produit ne correspond au filtre.' : "Vous n'avez encore publié aucun article.";
  list.map(createRow).forEach((row) => box.appendChild(row));
};

const openModal = (product = null) => {
  form.reset();
  uploadedImg = '';
  ['#errName', '#errPrice', '#errShortDesc'].forEach((s) => { qs(s).textContent = ''; });
  qs('#formGlobalError').hidden = true;
  qs('#formModalTitle').textContent = product ? 'Modifier le produit' : 'Ajouter un produit';
  qs('#saveProductBtn').textContent = product ? 'Enregistrer' : 'Ajouter';
  qs('#editingId').value = product ? product.id : '';
  if (product) {
    qs('#prodName').value = product.name;
    qs('#prodCategory').value = product.category;
    qs('#prodPrice').value = product.price;
    qs('#prodShortDesc').value = product.shortDescription;
  }
  modal.hidden = false;
};

qs('#prodImageFile').addEventListener('change', async () => {
  const file = qs('#prodImageFile').files[0];
  uploadedImg = file ? await readImage(file) : '';
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  ['#errName', '#errPrice', '#errShortDesc'].forEach((s) => { qs(s).textContent = ''; });
  qs('#formGlobalError').hidden = true;

  const editId = qs('#editingId').value ? Number(qs('#editingId').value) : null;
  const name = qs('#prodName').value.trim();
  const category = qs('#prodCategory').value;
  const price = Number(qs('#prodPrice').value);
  const desc = qs('#prodShortDesc').value.trim();

  let ok = true;
  if (name.length < 2) { qs('#errName').textContent = 'Nom requis.'; ok = false; }
  if (!price || price <= 0) { qs('#errPrice').textContent = 'Prix invalide.'; ok = false; }
  if (desc.length < 4) { qs('#errShortDesc').textContent = 'Description requise.'; ok = false; }
  if (!ok) return;

  const source = editId ? findSource(editId) : null;
  const old = source ? source.item : null;
  const targetKey = source ? source.key : KEYS.custom;
  const list = source ? source.list : readData(KEYS.custom);
  const item = editId && targetKey === KEYS.products
    ? Object.assign({}, old, { name, category, price, shortDescription: desc, description: desc, image: uploadedImg || old.image })
    : new Product(editId || Date.now(), name, category, price, desc, uploadedImg || (old ? old.image : ''), old ? old.ownerId : userId, old ? old.ownerName : userName, old ? old.status : 'available', old ? old.sizes : null);
  const updated = editId ? list.map((p) => (p.id === editId ? item : p)) : [item].concat(list);

  try {
    saveData(targetKey, updated);
    if (targetKey === KEYS.products) baseProducts = updated;
  } catch {
    qs('#formGlobalError').textContent = 'Stockage local plein : choisissez une image plus légère.';
    qs('#formGlobalError').hidden = false;
    return;
  }

  modal.hidden = true;
  render();
  showToast(editId ? 'Produit mis à jour !' : 'Produit ajouté !');
});

// Délégation d'événements
qs('#myProductsList').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const source = findSource(id);
  if (!source) return;
  const { key, list, item } = source;

  if (btn.dataset.action === 'edit') return openModal(item);
  if (btn.dataset.action === 'toggle') {
    item.status = item.status === 'unavailable' ? 'available' : 'unavailable';
    saveData(key, list);
    if (key === KEYS.products) baseProducts = list;
    render();
    return showToast(item.status === 'available' ? 'Produit disponible' : 'Produit en rupture');
  }
  if (btn.dataset.action === 'delete' && confirm(`Supprimer « ${item.name} » ?`)) {
    const updated = list.filter((p) => p.id !== id);
    saveData(key, updated);
    if (key === KEYS.products) baseProducts = updated;
    saveData(KEYS.cart, readData(KEYS.cart).filter((c) => c.id !== id));
    render();
    showToast('Produit supprimé');
  }
});

const init = async () => {
  if (!userId) { qs('#authNotice').hidden = false; qs('#openAddModalBtn').hidden = true; return; }
  if (isAdmin) baseProducts = await loadBaseProducts();
  qs('#manageContent').hidden = false;
  render();
};
init();

qs('#openAddModalBtn').addEventListener('click', () => openModal());
qs('#emptyAddBtn').addEventListener('click', () => openModal());
qs('#closeFormModalBtn').addEventListener('click', () => { modal.hidden = true; });
qs('#cancelFormBtn').addEventListener('click', () => { modal.hidden = true; });
modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });
qs('#searchInput').addEventListener('input', debounce(render));
qs('#categoryFilter').addEventListener('change', render);
qs('#statusFilter').addEventListener('change', render);
