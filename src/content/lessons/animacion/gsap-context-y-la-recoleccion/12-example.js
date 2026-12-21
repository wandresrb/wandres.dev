const ctx = gsap.context(() => {
  const alRedimensionar = () => ScrollTrigger.refresh();
  const temporizador = setInterval(actualizarReloj, 1000);

  window.addEventListener("resize", alRedimensionar);
  gsap.from(".reloj", { autoAlpha: 0 });

  return () => {
    window.removeEventListener("resize", alRedimensionar);
    clearInterval(temporizador);
  };
}, contenedor);
