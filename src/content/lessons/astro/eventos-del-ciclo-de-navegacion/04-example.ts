document.addEventListener('astro:before-preparation', () => {
  document.body.classList.add('cargando');
});
document.addEventListener('astro:page-load', () => {
  document.body.classList.remove('cargando');
});
