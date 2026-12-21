const observadorVisibilidad = new IntersectionObserver(
  ([entrada]) => {
    if (entrada.isIntersecting) escena.reanudar();
    else escena.pausar();
  },
  { threshold: 0 },
);
observadorVisibilidad.observe(contenedor);
