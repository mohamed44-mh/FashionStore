const KEYS = {
  users: 'fashionstore_users',
  session: 'fashionstore_session',
  email: 'fashionstore_remembered_email',
  products: 'fashionstore_products',
  custom: 'fashionstore_custom_products',
  cart: 'fashionstore_cart',
};
const ADMIN = { id: 'admin', fullName: 'Admin', email: 'admin@gmail.com', password: '1234567', role: 'admin' };
const DEFAULT_IMG = 'images/platform-clothes.jpg';

const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Chemise Classique en Coton', category: 'Homme', price: 299, image: 'images/products/homme-chemise-blanche.jpg', shortDescription: 'Chemise blanche coupe ajustée en coton respirant.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 2, name: 'Blazer Beige Élégant', category: 'Homme', price: 649, image: 'images/products/homme-veste-marine.jpg', shortDescription: 'Blazer structuré beige facile à assortir.', sizes: ['M', 'L', 'XL'] },
  { id: 3, name: 'Pull Maille Douce Gris', category: 'Homme', price: 349, image: 'images/products/homme-pull-gris.jpg', shortDescription: 'Pull col rond en maille chaude et confortable.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 4, name: 'Veste Bomber Terracotta', category: 'Femme', price: 499, image: 'images/products/femme-trench-beige.jpg', shortDescription: 'Veste zippée légère couleur terracotta moderne.', sizes: ['XS', 'S', 'M', 'L'] },
  { id: 5, name: 'Robe Midi Fleurie Rouge', category: 'Femme', price: 459, image: 'images/products/femme-robe-noire.jpg', shortDescription: 'Robe midi rouge fleurie ceinturée à la taille.', sizes: ['XS', 'S', 'M', 'L'] },
  { id: 6, name: 'Pull Col Roulé Crème', category: 'Femme', price: 319, image: 'images/products/femme-pull-creme.jpg', shortDescription: 'Pull doux couleur crème à col roulé.', sizes: ['S', 'M', 'L'] },
  { id: 7, name: 'Sweat à Capuche Gris', category: 'Enfant', price: 199, image: 'images/products/enfant-sweat-navy.jpg', shortDescription: 'Sweat doux gris pensé pour le quotidien.', sizes: ['4-6 ans', '6-8 ans', '8-10 ans'] },
  { id: 8, name: 'Bonnet Maille Enfant', category: 'Enfant', price: 99, image: 'images/products/enfant-veste-denim.jpg', shortDescription: 'Bonnet côtelé chaud en plusieurs couleurs.', sizes: ['4-6 ans', '6-10 ans'] },
  { id: 9, name: 'Pantalon Chino Beige', category: 'Enfant', price: 189, image: 'images/products/enfant-pantalon-beige.jpg', shortDescription: 'Pantalon souple beige pratique.', sizes: ['4-6 ans', '6-8 ans', '8-10 ans'] },
  { id: 10, name: 'Sac Cabas Camel', category: 'Accessoires', price: 299, image: 'images/products/acc-sac-cuir.jpg', shortDescription: 'Sac cabas camel épuré et spacieux.', sizes: ['Taille unique'] },
  { id: 11, name: "Écharpe Rayée d'Hiver", category: 'Accessoires', price: 149, image: 'images/products/acc-echarpe-laine.jpg', shortDescription: 'Écharpe douce à franges et rayures.', sizes: ['Taille unique'] },
  { id: 12, name: 'Lunettes de Soleil Dorées', category: 'Accessoires', price: 229, image: 'images/products/acc-lunettes-soleil.jpg', shortDescription: 'Monture ronde dorée à verres teintés.', sizes: ['Taille unique'] },
];

const qs = (sel) => document.querySelector(sel);
const formatPrice = (price) => `${price} DH`;

// localStorage : getItem + JSON.parse + try/catch + paramètre par défaut
const readData = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

// localStorage : setItem + JSON.stringify
const saveData = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// fetch() + async/await + try/catch (charge le catalogue de base une seule fois)

const loadBaseProducts = async () => {
  let base = readData(KEYS.products, null);
  if (base === null) {
    try {
      const res = await fetch('data/products.json');
      base = await res.json();
    } catch {
      base = DEFAULT_PRODUCTS;
    }
    saveData(KEYS.products, base);
  }
  return base;
};

// DOM : createElement
const el = (tag, cls = '', text = '') => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== '') node.textContent = text;
  return node;
};

// Debouncing
const debounce = (fn, delay = 300) => {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
};

// Promise explicite
const wait = (ms = 800) => new Promise((resolve) => setTimeout(resolve, ms));
