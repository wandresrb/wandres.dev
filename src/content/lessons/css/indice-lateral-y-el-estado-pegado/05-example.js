const enlaces = new Map();
document.querySelectorAll('.indice a[href^="#"]').forEach((a) => {
  const destino = document.querySelector(a.getAttribute('href'));
  if (destino) enlaces.set(destino, a);
});

const observador = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    const a = enlaces.get(entrada.target);
    if (a) a.setAttribute('aria-current', entrada.isIntersecting ? 'true' : 'false');
  }
}, {
  // la banda activa es el tercio superior del viewport
  rootMargin: '0px 0px -66% 0px',
  threshold: 0,
});

enlaces.forEach((_, destino) => observador.observe(destino));
