const header = document.querySelector('.header');
const updateHeaderShadow = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 0);
};
window.addEventListener('scroll', updateHeaderShadow, { passive: true });
window.addEventListener('pageshow', updateHeaderShadow);
updateHeaderShadow();
