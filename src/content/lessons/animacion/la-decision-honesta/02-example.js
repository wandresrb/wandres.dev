const observador = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.add('visto');
      observador.unobserve(entrada.target);   // una sola vez
    }
  },
  { rootMargin: '0px 0px -20% 0px', threshold: 0.15 }
);

document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));
