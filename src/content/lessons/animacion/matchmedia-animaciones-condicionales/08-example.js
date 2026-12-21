mm.add("(min-width: 900px)", (contexto) => {
  const alPulsar = () => gsap.to(".panel", { x: 0, duration: 0.4 });

  contexto.add("abrir", () => gsap.to(".panel", { x: 320, duration: 0.4 }));
  document.querySelector("#cerrar").addEventListener("click", alPulsar);

  return () => {
    // Solo limpieza propia. La reversion de GSAP ya ocurre sola
    document.querySelector("#cerrar").removeEventListener("click", alPulsar);
  };
});
