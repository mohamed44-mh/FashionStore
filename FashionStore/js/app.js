// Année actuelle dans le footer
const year = document.getElementById('year');
if (year) {
  year.textContent = new Date().getFullYear();
}

// Redirection vers login.html
const goToLogin = () => {
  window.location.href = 'login.html';
};

document.getElementById('loginBtn')?.addEventListener('click', goToLogin);
document.getElementById('discoverBtn')?.addEventListener('click', goToLogin);
document.getElementById('aboutBtn')?.addEventListener('click', goToLogin);

// Ouverture / fermeture du menu mobile
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');

if (menuBtn && nav) {
  const closeMenu = () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', isOpen);
  });

  nav.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', closeMenu);
  });

  // Fermer le menu si l'écran passe en format desktop ou avec la touche Échap
  window.addEventListener('resize', () => {
    if (window.innerWidth > 640) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}
