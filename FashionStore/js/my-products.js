// Clés localStorage partagées avec la boutique
const SESSION_KEY = 'fashionstore_session';
const CUSTOM_PRODUCTS_KEY = 'fashionstore_custom_products';
const CART_KEY = 'fashionstore_cart';
const DEFAULT_IMAGE = 'images/platform-clothes.jpg';

const $ = (id) => document.getElementById(id);

const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
const currentUserId = session ? String(session.id || session.email) : null;
const currentUserName = session?.fullName || 'Invité';

const modal = $('productFormModal');
const form = $('productForm');
const toast = $('toast');
let uploadedImageData = '';
let toastTimer;

// En-tête utilisateur & Déconnexion
$('userNameText').textContent = currentUserName;
$('year').textContent = new Date().getFullYear();

$('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'login.html';
});

// Menu mobile
const menuBtn = $('menuBtn');
const nav = $('nav');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

// Utilitaires
const getAllCustom = () => JSON.parse(localStorage.getItem(CUSTOM_PRODUCTS_KEY) || '[]');
const saveAllCustom = (list) => localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(list));
const getMyProducts = () => getAllCustom().filter((p) => String(p.ownerId) === currentUserId);

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 2300);
}

// Vérification connexion
if (!currentUserId) {
  $('authNotice').hidden = false;
  $('manageContent').hidden = true;
  $('openAddModalBtn').hidden = true;
} else {
  $('manageContent').hidden = false;
  renderMyProducts();
}

// Affichage des produits de l'utilisateur connecté
function renderMyProducts() {
  const mine = getMyProducts();
  const availableCount = mine.filter((p) => p.status !== 'unavailable').length;
  $('statTotal').textContent = mine.length;
  $('statAvailable').textContent = availableCount;
  $('statUnavailable').textContent = mine.length - availableCount;

  const query = $('searchInput').value.trim().toLowerCase();
  const cat = $('categoryFilter').value;
  const status = $('statusFilter').value;

  const filtered = mine.filter((p) => {
    const pStatus = p.status === 'unavailable' ? 'unavailable' : 'available';
    const matchText =
      p.name.toLowerCase().includes(query) ||
      p.shortDescription.toLowerCase().includes(query);
    const matchCat = cat === 'all' || p.category === cat;
    const matchStatus = status === 'all' || pStatus === status;
    return matchText && matchCat && matchStatus;
  });

  const listEl = $('myProductsList');
  const emptyEl = $('emptyState');

  if (!filtered.length) {
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    $('emptyMessage').textContent = mine.length
      ? 'Aucun produit ne correspond à votre filtre.'
      : "Vous n'avez encore publié aucun article.";
    return;
  }

  emptyEl.hidden = true;
  listEl.innerHTML = filtered
    .map((p) => {
      const isOut = p.status === 'unavailable';
      return `
        <article class="manage-item">
          <img class="manage-item-img" src="${p.image || DEFAULT_IMAGE}" alt="${p.name}" onerror="this.src='${DEFAULT_IMAGE}'">
          <div class="manage-item-info">
            <h3>${p.name}</h3>
            <div class="manage-meta">
              <span class="product-category">${p.category}</span>
              <span class="manage-price">${p.price} DH</span>
              <span class="status-pill ${isOut ? 'unavailable' : 'available'}">
                ${isOut ? 'En rupture' : 'Disponible'}
              </span>
            </div>
            <p class="manage-desc">${p.shortDescription}</p>
          </div>
          <div class="manage-actions">
            <button type="button" class="btn-action" data-action="edit" data-id="${p.id}">Modifier</button>
            <button type="button" class="btn-action status" data-action="toggle" data-id="${p.id}">
              ${isOut ? 'Rendre dispo' : 'Mettre rupture'}
            </button>
            <button type="button" class="btn-action delete" data-action="delete" data-id="${p.id}">Supprimer</button>
          </div>
        </article>`;
    })
    .join('');
}

// Modale Ajouter / Modifier
function updateModalPreview() {
  const img = $('modalPreviewImg');
  img.src = uploadedImageData || $('prodImageUrl').value.trim() || DEFAULT_IMAGE;
  img.onerror = () => (img.src = DEFAULT_IMAGE);
}

function clearFormErrors() {
  $('errName').textContent = '';
  $('errPrice').textContent = '';
  $('errShortDesc').textContent = '';
  $('formGlobalError').hidden = true;
}

function openFormModal(product = null) {
  form.reset();
  clearFormErrors();
  uploadedImageData = '';

  if (product) {
    $('formModalTitle').textContent = 'Modifier le produit';
    $('saveProductBtn').textContent = 'Enregistrer les modifications';
    $('editingId').value = product.id;
    $('prodName').value = product.name;
    $('prodCategory').value = product.category;
    $('prodPrice').value = product.price;
    $('prodStatus').value = product.status === 'unavailable' ? 'unavailable' : 'available';
    $('prodShortDesc').value = product.shortDescription;
    $('prodDesc').value = product.description || '';

    if (product.image && product.image.startsWith('data:')) {
      uploadedImageData = product.image;
      $('prodImageUrl').value = '';
    } else {
      $('prodImageUrl').value = product.image || '';
    }

    const sizes = product.sizes || [];
    document.querySelectorAll('input[name="size"]').forEach((cb) => {
      cb.checked = sizes.includes(cb.value);
    });
  } else {
    $('formModalTitle').textContent = 'Ajouter un produit';
    $('saveProductBtn').textContent = 'Publier le produit';
    $('editingId').value = '';
    $('prodStatus').value = 'available';
  }

  updateModalPreview();
  modal.hidden = false;
}

const closeFormModal = () => {
  modal.hidden = true;
};

// Lecture et compression de l'image importée
$('prodImageFile').addEventListener('change', () => {
  const file = $('prodImageFile').files[0];
  if (!file) {
    uploadedImageData = '';
    return updateModalPreview();
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const temp = new Image();
    temp.onload = () => {
      const scale = Math.min(1, 700 / temp.width);
      const canvas = document.createElement('canvas');
      canvas.width = temp.width * scale;
      canvas.height = temp.height * scale;
      canvas.getContext('2d').drawImage(temp, 0, 0, canvas.width, canvas.height);
      uploadedImageData = canvas.toDataURL('image/jpeg', 0.78);
      updateModalPreview();
    };
    temp.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

$('prodImageUrl').addEventListener('input', updateModalPreview);

// Enregistrement (Ajout ou Modification)
form.addEventListener('submit', (e) => {
  e.preventDefault();
  clearFormErrors();

  const editingId = $('editingId').value ? Number($('editingId').value) : null;
  const name = $('prodName').value.trim();
  const price = Number($('prodPrice').value);
  const shortDescription = $('prodShortDesc').value.trim();
  const description = $('prodDesc').value.trim() || shortDescription;
  const sizes = [...document.querySelectorAll('input[name="size"]:checked')].map((el) => el.value);

  let valid = true;
  if (name.length < 2) {
    $('errName').textContent = 'Veuillez saisir le nom du produit.';
    valid = false;
  }
  if (!price || price <= 0) {
    $('errPrice').textContent = 'Veuillez saisir un prix valide.';
    valid = false;
  }
  if (shortDescription.length < 4) {
    $('errShortDesc').textContent = 'Veuillez saisir une courte description.';
    valid = false;
  }
  if (!valid) return;

  const list = getAllCustom();
  const productData = {
    id: editingId || Date.now(),
    name,
    category: $('prodCategory').value,
    price,
    status: $('prodStatus').value,
    image: uploadedImageData || $('prodImageUrl').value.trim() || DEFAULT_IMAGE,
    shortDescription,
    description,
    sizes: sizes.length ? sizes : ['Taille unique'],
    isCustom: true,
    ownerId: currentUserId,
    ownerName: currentUserName,
  };

  if (editingId) {
    const idx = list.findIndex((p) => p.id === editingId && String(p.ownerId) === currentUserId);
    if (idx !== -1) list[idx] = productData;
  } else {
    list.unshift(productData);
  }

  try {
    saveAllCustom(list);
  } catch {
    const err = $('formGlobalError');
    err.textContent = 'Stockage local plein : utilisez une image plus légère ou une URL.';
    err.hidden = false;
    return;
  }

  closeFormModal();
  renderMyProducts();
  showToast(editingId ? 'Produit mis à jour !' : 'Produit ajouté à la boutique !');
});

// Actions sur chaque produit : Modifier / Statut / Supprimer
$('myProductsList').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const list = getAllCustom();
  const idx = list.findIndex((p) => p.id === id && String(p.ownerId) === currentUserId);
  if (idx === -1) return;

  if (btn.dataset.action === 'edit') {
    openFormModal(list[idx]);
  } else if (btn.dataset.action === 'toggle') {
    list[idx].status = list[idx].status === 'unavailable' ? 'available' : 'unavailable';
    saveAllCustom(list);
    renderMyProducts();
    showToast(list[idx].status === 'available' ? 'Produit marqué disponible' : 'Produit mis en rupture');
  } else if (btn.dataset.action === 'delete') {
    if (!confirm(`Supprimer « ${list[idx].name} » ?`)) return;
    list.splice(idx, 1);
    saveAllCustom(list);

    // Retirer aussi du panier s'il s'y trouve
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]').filter((item) => item.id !== id);
    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    renderMyProducts();
    showToast('Produit supprimé');
  }
});

// Événements
$('openAddModalBtn').addEventListener('click', () => openFormModal());
$('emptyAddBtn').addEventListener('click', () => openFormModal());
$('closeFormModalBtn').addEventListener('click', closeFormModal);
$('cancelFormBtn').addEventListener('click', closeFormModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeFormModal();
});
$('searchInput').addEventListener('input', renderMyProducts);
$('categoryFilter').addEventListener('change', renderMyProducts);
$('statusFilter').addEventListener('change', renderMyProducts);
