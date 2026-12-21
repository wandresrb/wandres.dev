const observador = new IntersectionObserver(
(entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.src = e.target.dataset.src;
      observador.unobserve(e.target);
    }
},
{ rootMargin: '600px 0px' },   // empezar a cargar 600 px antes de que se vea
);
