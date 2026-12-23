// Clés localStorage
const SESSION_KEY = 'fashionstore_session';
const PRODUCTS_KEY = 'fashionstore_products';
const CUSTOM_PRODUCTS_KEY = 'fashionstore_custom_products';
const CART_KEY = 'fashionstore_cart';
const DEFAULT_IMAGE = 'images/platform-clothes.jpg';

// Produits par défaut si la page est ouverte directement sans serveur local (file://)
const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Chemise Classique en Coton', category: 'Homme', price: 299, image: 'images/products/homme-chemise-blanche.jpg', shortDescription: 'Chemise blanche coupe ajustée en coton respirant.', description: 'Indispensable du vestiaire masculin, cette chemise blanche en coton doux offre une coupe soignée et un confort durable au bureau comme en sortie.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 2, name: 'Blazer Beige Élégant', category: 'Homme', price: 649, image: 'images/products/homme-veste-marine.jpg', shortDescription: 'Blazer structuré beige facile à assortir avec un jean.', description: 'Une veste beige moderne au tombé impeccable, parfaite à associer avec une chemise habillée, un jean foncé et des chaussures de ville.', sizes: ['M', 'L', 'XL'] },
  { id: 3, name: 'Pull Maille Douce Gris', category: 'Homme', price: 349, image: 'images/products/homme-pull-gris.jpg', shortDescription: 'Pull col rond en maille chaude et confortable.', description: "Confectionné dans une maille agréable à porter, ce pull gris chiné s'adapte facilement aux tenues d'automne et d'hiver.", sizes: ['S', 'M', 'L', 'XL'] },
  { id: 4, name: 'Veste Bomber Terracotta', category: 'Femme', price: 499, image: 'images/products/femme-trench-beige.jpg', shortDescription: 'Veste zippée légère couleur terracotta moderne.', description: 'Une veste bomber polyvalente de mi-saison avec poches latérales zippées, idéale pour apporter une touche actuelle à vos tenues décontractées.', sizes: ['XS', 'S', 'M', 'L'] },
  { id: 5, name: 'Robe Midi Fleurie Rouge', category: 'Femme', price: 459, image: 'images/products/femme-robe-noire.jpg', shortDescription: 'Robe midi rouge fleurie ceinturée à la taille.', description: 'Une robe légère au motif floral délicat avec ceinture ajustée, parfaite pour les beaux jours, les sorties ou un événement.', sizes: ['XS', 'S', 'M', 'L'] },
  { id: 6, name: 'Pull Col Roulé Crème', category: 'Femme', price: 319, image: 'images/products/femme-pull-creme.jpg', shortDescription: 'Pull doux couleur crème à col roulé confortable.', description: 'Pièce chaude et lumineuse, ce pull en maille côtelée apporte une touche soignée et facile à assortir avec un pantalon ou une jupe.', sizes: ['S', 'M', 'L'] },
  { id: 7, name: 'Sweat à Capuche Gris', category: 'Enfant', price: 199, image: 'images/products/enfant-sweat-navy.jpg', shortDescription: 'Sweat doux gris à capuche pensé pour le quotidien.', description: 'Conçu pour suivre toutes les activités, ce sweat en molleton souple garantit chaleur, douceur et liberté de mouvement.', sizes: ['4-6 ans', '6-8 ans', '8-10 ans', '10-12 ans'] },
  { id: 8, name: 'Bonnet Maille Enfant', category: 'Enfant', price: 99, image: 'images/products/enfant-veste-denim.jpg', shortDescription: 'Bonnet côtelé chaud disponible en plusieurs couleurs.', description: "Un bonnet tricoté doux et extensible pour garder les enfants bien au chaud tout l'hiver avec des teintes modernes.", sizes: ['4-6 ans', '6-10 ans', '10-12 ans'] },
  { id: 9, name: 'Pantalon Chino Beige', category: 'Enfant', price: 189, image: 'images/products/enfant-pantalon-beige.jpg', shortDescription: 'Pantalon souple beige pratique pour toute la semaine.', description: 'Un chino confortable et résistant qui se marie très bien avec un t-shirt blanc ou une veste en jean.', sizes: ['4-6 ans', '6-8 ans', '8-10 ans', '10-12 ans'] },
  { id: 10, name: 'Sac Cabas Camel', category: 'Accessoires', price: 299, image: 'images/products/acc-sac-cuir.jpg', shortDescription: 'Sac cabas camel épuré et spacieux pour le quotidien.', description: 'Un cabas léger au design minimaliste et aux anses solides, pratique pour emporter vos essentiels au travail ou en sortie.', sizes: ['Taille unique'] },
  { id: 11, name: "Écharpe Rayée d'Hiver", category: 'Accessoires', price: 149, image: 'images/products/acc-echarpe-laine.jpg', shortDescription: 'Écharpe douce à franges et rayures chaudes.', description: "Accessoire polyvalent pour homme et femme, cette écharpe à motifs rayés apporte chaleur et caractère à vos manteaux d'hiver.", sizes: ['Taille unique'] },
  { id: 12, name: 'Lunettes de Soleil Dorées', category: 'Accessoires', price: 229, image: 'images/products/acc-lunettes-soleil.jpg', shortDescription: 'Monture ronde dorée élégante à verres teintés.', description: "Un design raffiné et intemporel à fine monture dorée pour compléter vos tenues d'été comme de mi-saison.", sizes: ['Taille unique'] },
];

// État
let products = [];
let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
let currentProductId = null;
let toastTimer;

// Raccourci DOM
const $ = (id) => document.getElementById(id);
const grid = $('productsGrid');
const searchInput = $('searchInput');
const categoryFilter = $('categoryFilter');
const priceFilter = $('priceFilter');
const sortSelect = $('sortSelect');
const resetBtn = $('resetFiltersBtn');
const emptyState = $('emptyState');
const cartDrawer = $('cartDrawer');
const productModal = $('productModal');
const toast = $('toast');

const formatPrice = (price) => `${price} DH`;
const save = (key, data) => localStorage.setItem(key, JSON.stringify(data));

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 2200);
}

// Utilisateur connecté & Déconnexion
const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
const userName = session?.fullName || 'Invité';
$('userNameText').textContent = userName;
$('welcomeHeading').textContent = session?.fullName ? `Bonjour, ${userName} !` : 'Catalogue FashionStore';
$('year').textContent = new Date().getFullYear();

$('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'login.html';
});

// Chargement des produits (JSON + produits ajoutés dans localStorage)
async function loadProducts() {
  const customProducts = JSON.parse(localStorage.getItem(CUSTOM_PRODUCTS_KEY) || '[]');
  let baseProducts = [];

  try {
    const res = await fetch('data/products.json');
    if (!res.ok) throw new Error('Erreur HTTP');
    baseProducts = await res.json();
    save(PRODUCTS_KEY, baseProducts);
  } catch {
    const cached = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
    baseProducts = cached.length ? cached : DEFAULT_PRODUCTS;
    save(PRODUCTS_KEY, baseProducts);
  }

  products = [...customProducts, ...baseProducts];
  renderProducts();
}

// Filtrer, trier et afficher les produits
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const price = priceFilter.value;
  const sort = sortSelect.value;

  let list = products.filter((p) => {
    const matchText =
      p.name.toLowerCase().includes(query) ||
      p.shortDescription.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    const matchCat = category === 'all' || p.category === category;
    const matchPrice =
      price === 'all' ||
      (price === '0-250' && p.price < 250) ||
      (price === '250-500' && p.price >= 250 && p.price <= 500) ||
      (price === '500+' && p.price > 500);
    return matchText && matchCat && matchPrice;
  });

  if (sort === 'asc') list.sort((a, b) => a.price - b.price);
  if (sort === 'desc') list.sort((a, b) => b.price - a.price);

  const hasFilters = query || category !== 'all' || price !== 'all' || sort !== 'default';
  resetBtn.hidden = !hasFilters;
  emptyState.hidden = list.length > 0;

  grid.innerHTML = list
    .map((p) => {
      const outOfStock = p.status === 'unavailable';
      return `
      <article class="product-card">
        <div class="product-media">
          <img src="${p.image || DEFAULT_IMAGE}" alt="${p.name}" loading="lazy" onerror="this.src='${DEFAULT_IMAGE}'">
          ${p.isCustom ? '<span class="new-badge">Ajouté</span>' : ''}
          ${outOfStock ? '<span class="stock-badge">Rupture</span>' : ''}
        </div>
        <div class="product-body">
          <div class="product-top">
            <span class="product-category">${p.category}</span>
            <span class="product-price">${formatPrice(p.price)}</span>
          </div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.shortDescription}</p>
          <div class="product-actions">
            <button type="button" class="btn-card-outline" data-action="details" data-id="${p.id}">Voir détails</button>
            <button type="button" class="btn-card-add" data-action="add" data-id="${p.id}" ${outOfStock ? 'disabled' : ''}>
              ${outOfStock ? 'Indisponible' : 'Ajouter'}
            </button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

// Panier
function updateCartBadge() {
  $('cartCountBadge').textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(id) {
  const product = products.find((x) => x.id === id);
  if (!product || product.status === 'unavailable') return showToast('Produit actuellement indisponible');
  const item = cart.find((x) => x.id === id);
  if (item) item.qty++;
  else cart.push({ id, qty: 1 });
  save(CART_KEY, cart);
  updateCartBadge();
  renderCart();
  showToast('Produit ajouté au panier');
}

function renderCart() {
  const container = $('cartItems');
  if (!cart.length) {
    container.innerHTML = '<p class="cart-empty">Votre panier est vide.</p>';
    $('cartTotal').textContent = '0 DH';
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item) => {
      const p = products.find((x) => x.id === item.id);
      if (!p) return '';
      total += p.price * item.qty;
      return `
        <div class="cart-item">
          <img src="${p.image || DEFAULT_IMAGE}" alt="${p.name}" onerror="this.src='${DEFAULT_IMAGE}'">
          <div>
            <h3>${p.name}</h3>
            <p class="cart-item-price">${formatPrice(p.price)}</p>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-cart="dec" data-id="${p.id}">-</button>
              <span class="qty-value">${item.qty}</span>
              <button type="button" class="qty-btn" data-cart="inc" data-id="${p.id}">+</button>
            </div>
          </div>
          <button type="button" class="remove-btn" data-cart="remove" data-id="${p.id}">Retirer</button>
        </div>`;
    })
    .join('');

  $('cartTotal').textContent = formatPrice(total);
}

// Modale détails produit
function openModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  currentProductId = p.id;
  $('modalImg').src = p.image || DEFAULT_IMAGE;
  $('modalImg').alt = p.name;
  $('modalImg').onerror = () => ($('modalImg').src = DEFAULT_IMAGE);
  $('modalCategory').textContent = p.category;
  $('modalTitle').textContent = p.name;
  const sellerEl = $('modalSeller');
  if (p.ownerName) {
    sellerEl.textContent = `Publié par : ${p.ownerName}`;
    sellerEl.hidden = false;
  } else {
    sellerEl.hidden = true;
  }
  $('modalPrice').textContent = formatPrice(p.price);
  $('modalDesc').textContent = p.description || p.shortDescription;
  const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['Taille unique'];
  $('modalSizes').innerHTML = sizes.map((s) => `<span class="size-chip">${s}</span>`).join('');
  const outOfStock = p.status === 'unavailable';
  $('modalAddCartBtn').disabled = outOfStock;
  $('modalAddCartBtn').textContent = outOfStock ? 'Indisponible' : 'Ajouter au panier';
  productModal.hidden = false;
}

const closeModal = () => {
  productModal.hidden = true;
  currentProductId = null;
};

// Réinitialiser filtres
function resetFilters() {
  searchInput.value = '';
  categoryFilter.value = 'all';
  priceFilter.value = 'all';
  sortSelect.value = 'default';
  renderProducts();
}

// Événements
searchInput.addEventListener('input', renderProducts);
categoryFilter.addEventListener('change', renderProducts);
priceFilter.addEventListener('change', renderProducts);
sortSelect.addEventListener('change', renderProducts);
resetBtn.addEventListener('click', resetFilters);
$('emptyResetBtn').addEventListener('click', resetFilters);

grid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === 'add') addToCart(id);
  if (btn.dataset.action === 'details') openModal(id);
});

$('modalCloseBtn').addEventListener('click', closeModal);
productModal.addEventListener('click', (e) => {
  if (e.target === productModal) closeModal();
});
$('modalAddCartBtn').addEventListener('click', () => currentProductId && addToCart(currentProductId));

$('cartToggleBtn').addEventListener('click', () => {
  renderCart();
  cartDrawer.hidden = false;
});
$('cartCloseBtn').addEventListener('click', () => (cartDrawer.hidden = true));
cartDrawer.addEventListener('click', (e) => {
  if (e.target === cartDrawer) cartDrawer.hidden = true;
});

$('cartItems').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-cart]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const item = cart.find((x) => x.id === id);
  if (btn.dataset.cart === 'inc' && item) item.qty++;
  if (btn.dataset.cart === 'dec' && item) item.qty--;
  if (btn.dataset.cart === 'remove' || (item && item.qty <= 0)) {
    cart = cart.filter((x) => x.id !== id);
  }
  save(CART_KEY, cart);
  updateCartBadge();
  renderCart();
});

$('clearCartBtn').addEventListener('click', () => {
  cart = [];
  save(CART_KEY, cart);
  updateCartBadge();
  renderCart();
  showToast('Panier vidé');
});

$('checkoutBtn').addEventListener('click', () => {
  if (!cart.length) return showToast('Votre panier est vide');
  cart = [];
  save(CART_KEY, cart);
  updateCartBadge();
  renderCart();
  cartDrawer.hidden = true;
  showToast('Commande validée !');
});

// Menu mobile
const menuBtn = $('menuBtn');
const nav = $('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a, button').forEach((el) => {
  el.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', false);
  });
});

// Initialisation
updateCartBadge();
loadProducts();
