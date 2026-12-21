inView(".seccion", (elemento) => {
  animate(elemento, { opacity: [0, 1], y: [24, 0] }, { duration: 0.5 });
  return () => animate(elemento, { opacity: 0 }, { duration: 0.2 });
});

scroll(animate("#barra", { scaleX: [0, 1] }, { ease: "linear" }));
