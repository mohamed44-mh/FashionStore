/**
 * FashionStore — Authentification (Vanilla JavaScript ES6+)
 * Stockage local via localStorage (sans backend).
 */

'use strict';

const USERS_KEY = 'fashionstore_users';
const SESSION_KEY = 'fashionstore_session';
const REMEMBERED_EMAIL_KEY = 'fashionstore_remembered_email';
const REDIRECT_URL = 'home.html';

// Éléments du DOM
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const globalMessage = document.getElementById('globalMessage');
const authImage = document.getElementById('authImage');
const authMediaTitle = document.getElementById('authMediaTitle');
const authMediaText = document.getElementById('authMediaText');
const yearSpan = document.getElementById('year');

// Contenu visuel distinct pour Connexion et Inscription
const AUTH_MEDIA = {
  login: {
    src: 'images/auth-login.jpg',
    alt: 'Showroom FashionStore avec manteaux et vestes modernes',
    title: 'Content de vous revoir',
    text: 'Connectez-vous pour retrouver votre espace client et suivre vos envies mode.',
  },
  register: {
    src: 'images/auth-register.jpg',
    alt: 'Étagères de vêtements FashionStore soigneusement pliés',
    title: 'Rejoignez FashionStore',
    text: 'Créez votre compte pour découvrir des vêtements modernes pour femme et homme.',
  },
};

// Année actuelle dans le footer
if (yearSpan) {
  yearSpan.textContent = String(new Date().getFullYear());
}

// =========================================================================
// Utilitaires localStorage & validation
// =========================================================================

const getUsers = () => {
  try {
    const data = localStorage.getItem(USERS_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const createSession = (user, remember = false) => {
  const session = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    loginAt: new Date().toISOString(),
    remember,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Affichage des messages
const showGlobalMessage = (text, type) => {
  globalMessage.textContent = text;
  globalMessage.className = `alert ${type}`;
  globalMessage.hidden = false;
};

const hideGlobalMessage = () => {
  globalMessage.textContent = '';
  globalMessage.hidden = true;
};

const setFieldError = (inputId, errorId, message) => {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (input) input.classList.toggle('input-error', Boolean(message));
  if (errorEl) errorEl.textContent = message;
};

const clearAllErrors = () => {
  document.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
  document.querySelectorAll('.input-error').forEach((el) => {
    el.classList.remove('input-error');
  });
  hideGlobalMessage();
};

// =========================================================================
// Bascule entre Connexion et Inscription
// =========================================================================

const switchMode = (mode) => {
  clearAllErrors();
  const isLogin = mode === 'login';

  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;

  loginTab.classList.toggle('active', isLogin);
  loginTab.setAttribute('aria-selected', String(isLogin));

  registerTab.classList.toggle('active', !isLogin);
  registerTab.setAttribute('aria-selected', String(!isLogin));

  // Mettre à jour la photo et le texte selon le mode
  const media = AUTH_MEDIA[isLogin ? 'login' : 'register'];
  if (authImage && media) {
    authImage.src = media.src;
    authImage.alt = media.alt;
  }
  if (authMediaTitle && media) {
    authMediaTitle.textContent = media.title;
  }
  if (authMediaText && media) {
    authMediaText.textContent = media.text;
  }
};

loginTab.addEventListener('click', () => switchMode('login'));
registerTab.addEventListener('click', () => switchMode('register'));
document.getElementById('switchToRegister').addEventListener('click', () => switchMode('register'));
document.getElementById('switchToLogin').addEventListener('click', () => switchMode('login'));

// =========================================================================
// Afficher / Masquer le mot de passe
// =========================================================================

document.querySelectorAll('.toggle-password').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetInput = document.getElementById(btn.dataset.target);
    if (!targetInput) return;

    const isHidden = targetInput.type === 'password';
    targetInput.type = isHidden ? 'text' : 'password';
    btn.classList.toggle('showing', isHidden);
    btn.setAttribute('aria-label', isHidden ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
  });
});

// =========================================================================
// Pré-remplir l'email si "Se souvenir de moi" a été coché
// =========================================================================

const rememberedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
if (rememberedEmail) {
  document.getElementById('loginEmail').value = rememberedEmail;
  document.getElementById('rememberMe').checked = true;
}

// =========================================================================
// 1. Gestion de la Connexion
// =========================================================================

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  clearAllErrors();

  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const remember = document.getElementById('rememberMe').checked;

  let isValid = true;

  if (!email) {
    setFieldError('loginEmail', 'loginEmailError', 'Veuillez saisir votre adresse email.');
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('loginEmail', 'loginEmailError', 'Veuillez saisir une adresse email valide.');
    isValid = false;
  }

  if (!password) {
    setFieldError('loginPassword', 'loginPasswordError', 'Veuillez saisir votre mot de passe.');
    isValid = false;
  }

  if (!isValid) return;

  const users = getUsers();
  const foundUser = users.find(
    (user) => user.email === email && user.password === password
  );

  if (!foundUser) {
    showGlobalMessage('Email ou mot de passe incorrect.', 'error');
    return;
  }

  // Gérer "Se souvenir de moi"
  if (remember) {
    localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
  } else {
    localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }

  // Créer la session et rediriger vers home.html
  createSession(foundUser, remember);
  document.getElementById('loginSubmitBtn').disabled = true;
  showGlobalMessage(`Bienvenue, ${foundUser.fullName} ! Redirection en cours…`, 'success');

  setTimeout(() => {
    window.location.href = REDIRECT_URL;
  }, 1000);
});

// =========================================================================
// 2. Gestion de l'Inscription
// =========================================================================

registerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  clearAllErrors();

  const fullName = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim().toLowerCase();
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;

  let isValid = true;

  if (!fullName || fullName.length < 2) {
    setFieldError('registerName', 'registerNameError', 'Veuillez saisir votre nom complet (minimum 2 caractères).');
    isValid = false;
  }

  if (!email) {
    setFieldError('registerEmail', 'registerEmailError', 'Veuillez saisir une adresse email.');
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError('registerEmail', 'registerEmailError', 'Veuillez saisir une adresse email valide.');
    isValid = false;
  }

  if (!password) {
    setFieldError('registerPassword', 'registerPasswordError', 'Veuillez choisir un mot de passe.');
    isValid = false;
  } else if (password.length < 6) {
    setFieldError('registerPassword', 'registerPasswordError', 'Le mot de passe doit contenir au moins 6 caractères.');
    isValid = false;
  }

  if (!confirmPassword) {
    setFieldError('registerConfirmPassword', 'registerConfirmPasswordError', 'Veuillez confirmer votre mot de passe.');
    isValid = false;
  } else if (password !== confirmPassword) {
    setFieldError('registerConfirmPassword', 'registerConfirmPasswordError', 'Les mots de passe ne correspondent pas.');
    isValid = false;
  }

  if (!isValid) return;

  const users = getUsers();
  const emailExists = users.some((user) => user.email === email);

  if (emailExists) {
    setFieldError('registerEmail', 'registerEmailError', 'Cette adresse email est déjà utilisée.');
    showGlobalMessage('Un compte existe déjà avec cette adresse email.', 'error');
    return;
  }

  // Enregistrer le nouvel utilisateur dans localStorage
  // (Projet front-end sans backend : ne jamais stocker un mot de passe en clair en production)
  const newUser = {
    id: Date.now().toString(),
    fullName,
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  // Créer la session, afficher le message de bienvenue et rediriger vers home.html
  createSession(newUser, false);
  document.getElementById('registerSubmitBtn').disabled = true;
  showGlobalMessage(`Compte créé avec succès ! Bienvenue, ${newUser.fullName} !`, 'success');

  setTimeout(() => {
    window.location.href = REDIRECT_URL;
  }, 1100);
});
