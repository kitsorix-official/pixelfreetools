const btn = document.getElementById('mobile-menu-toggle');
const nav = document.getElementById('mobile-nav');

if (btn && nav) {
  btn.addEventListener('click', () => {
    const isHidden = nav.classList.contains('hidden');
    nav.classList.toggle('hidden', !isHidden);
    btn.setAttribute('aria-expanded', String(isHidden));
  });
}
