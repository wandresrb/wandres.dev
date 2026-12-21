const ctx = gsap.context(() => {
  const observador = new ResizeObserver(() => ScrollTrigger.refresh());
  observador.observe(document.querySelector(".panel"));

  gsap.from(".tarjeta", { autoAlpha: 0, stagger: 0.1 });

  // Limpieza propia: lo que GSAP no puede saber
  return () => observador.disconnect();
});
