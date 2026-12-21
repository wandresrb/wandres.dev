useGSAP(
  (contexto, contextSafe) => {
    const alPulsar = contextSafe(() => {
      gsap.to(".panel", { x: 200, duration: 0.4 });
    });

    const boton = contenedor.current.querySelector(".abrir");
    boton.addEventListener("click", alPulsar);

    // La escucha SI hay que retirarla a mano
    return () => boton.removeEventListener("click", alPulsar);
  },
  { scope: contenedor }
);
