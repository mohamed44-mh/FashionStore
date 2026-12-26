const AUTH_MEDIA = {
  login: { src: 'images/auth-login.jpg', title: 'Content de vous revoir', text: 'Connectez-vous pour retrouver votre espace client.' },
  register: { src: 'images/auth-register.jpg', title: 'Rejoignez FashionStore', text: 'Créez votre compte pour explorer la boutique.' },
};

const loginForm = qs('#loginForm');
const registerForm = qs('#registerForm');
const msg = qs('#globalMessage');
qs('#year').textContent = new Date().getFullYear();

const isEmail = (v) => v.includes('@') && v.includes('.');
const showMsg = (text, type = 'error') => { msg.textContent = text; msg.className = `alert ${type}`; msg.hidden = false; };
const setErr = (inputId, errId, text) => { qs(inputId).classList.toggle('input-error', Boolean(text)); qs(errId).textContent = text; };
const clearErrors = () => {
  document.querySelectorAll('.field-error').forEach((e) => { e.textContent = ''; });
  document.querySelectorAll('.input-error').forEach((e) => e.classList.remove('input-error'));
  msg.hidden = true;
};

const createSession = (user, remember = false) => {
  saveData(KEYS.session, { id: user.id, fullName: user.fullName, email: user.email, role: user.role || 'user', remember });
};

const switchMode = (mode = 'login') => {
  clearErrors();
  const isLogin = mode === 'login';
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  qs('#loginTab').classList.toggle('active', isLogin);
  qs('#registerTab').classList.toggle('active', !isLogin);
  qs('#authImage').src = AUTH_MEDIA[mode].src;
  qs('#authMediaTitle').textContent = AUTH_MEDIA[mode].title;
  qs('#authMediaText').textContent = AUTH_MEDIA[mode].text;
};

qs('#loginTab').addEventListener('click', () => switchMode('login'));
qs('#registerTab').addEventListener('click', () => switchMode('register'));
qs('#switchToRegister').addEventListener('click', () => switchMode('register'));
qs('#switchToLogin').addEventListener('click', () => switchMode('login'));

document.querySelectorAll('.toggle-password').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = qs(`#${btn.dataset.target}`);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('showing', show);
  });
});

const savedEmail = localStorage.getItem(KEYS.email);
if (savedEmail) { qs('#loginEmail').value = savedEmail; qs('#rememberMe').checked = true; }

// Connexion
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();
  const email = qs('#loginEmail').value.trim().toLowerCase();
  const password = qs('#loginPassword').value;
  const remember = qs('#rememberMe').checked;

  if (!isEmail(email)) return setErr('#loginEmail', '#loginEmailError', 'Email invalide.');
  if (!password) return setErr('#loginPassword', '#loginPasswordError', 'Mot de passe requis.');

  const isAdminLogin = email === ADMIN.email && password === ADMIN.password;
  const user = isAdminLogin ? ADMIN : readData(KEYS.users).find((u) => u.email === email && u.password === password);
  if (!user) return showMsg('Email ou mot de passe incorrect.');

  if (remember) localStorage.setItem(KEYS.email, email);
  else localStorage.removeItem(KEYS.email);

  createSession(user, remember);
  qs('#loginSubmitBtn').disabled = true;
  showMsg(`Bienvenue, ${user.fullName} !`, 'success');
  await wait(800);
  window.location.href = 'home.html';
});

// Inscription
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();
  const fullName = qs('#registerName').value.trim();
  const email = qs('#registerEmail').value.trim().toLowerCase();
  const password = qs('#registerPassword').value;
  const confirm = qs('#registerConfirmPassword').value;

  let ok = true;
  if (fullName.length < 2) { setErr('#registerName', '#registerNameError', 'Nom requis (min 2).'); ok = false; }
  if (!isEmail(email)) { setErr('#registerEmail', '#registerEmailError', 'Email invalide.'); ok = false; }
  if (password.length < 6) { setErr('#registerPassword', '#registerPasswordError', 'Min 6 caractères.'); ok = false; }
  if (password !== confirm) { setErr('#registerConfirmPassword', '#registerConfirmPasswordError', 'Mots de passe différents.'); ok = false; }
  if (!ok) return;

  const users = readData(KEYS.users);
  if (email === ADMIN.email || users.find((u) => u.email === email)) {
    setErr('#registerEmail', '#registerEmailError', 'Email déjà utilisé.');
    return showMsg('Un compte existe déjà avec cet email.');
  }

  const newUser = { id: String(Date.now()), fullName, email, password, role: 'user' };
  users.push(newUser);
  saveData(KEYS.users, users);
  createSession(newUser);
  qs('#registerSubmitBtn').disabled = true;
  showMsg(`Compte créé ! Bienvenue, ${fullName} !`, 'success');
  await wait(900);
  window.location.href = 'home.html';
});
