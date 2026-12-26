const qs = (sel) => document.querySelector(sel);
const year = qs('#year');
if (year) year.textContent = new Date().getFullYear();

const goLogin = () => { window.location.href = 'login.html'; };
['#loginBtn', '#discoverBtn', '#aboutBtn'].forEach((s) => {
  const btn = qs(s);
  if (btn) btn.addEventListener('click', goLogin);
});

const menuBtn = qs('#menuBtn');
const nav = qs('#nav');
if (menuBtn && nav) {
  const close = () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', nav.classList.toggle('open')));
  document.querySelectorAll('#nav a, #nav button').forEach((item) => item.addEventListener('click', close));
  window.addEventListener('resize', () => { if (window.innerWidth > 640) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}
