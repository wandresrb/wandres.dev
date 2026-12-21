// Un div de 1px justo antes de la cabecera. Cuando deja de ser visible,
// la cabecera esta pegada. Cero lecturas de geometria.
const centinela = document.querySelector('.centinela');
const cabecera = document.querySelector('.cabecera');

new IntersectionObserver(
  ([entrada]) => cabecera.classList.toggle('pegada', !entrada.isIntersecting),
  { threshold: 0 }
).observe(centinela);
