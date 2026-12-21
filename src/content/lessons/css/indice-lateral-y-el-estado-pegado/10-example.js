const centinela = document.querySelector('.centinela');
const cabecera = document.querySelector('.cabecera');

new IntersectionObserver(([e]) => {
  cabecera.toggleAttribute('data-pegada', !e.isIntersecting);
}, { threshold: 0 }).observe(centinela);
