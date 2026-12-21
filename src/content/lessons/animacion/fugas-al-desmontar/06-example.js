function montarAnimaciones(contenedor) {
  return gsap.context((self) => {
    const boton = contenedor.querySelector(".abrir");

    // Registrada en el contexto: lo que cree al llamarse queda recogido
    self.add("abrir", () => gsap.to(".panel", { height: "auto", duration: 0.4 }));

    const alPulsar = () => self.abrir();

    gsap.from(".tarjeta", { autoAlpha: 0, y: 30, stagger: 0.08 });

    ScrollTrigger.create({
      trigger: contenedor,
      start: "top 70%",
      onEnter: () => contenedor.classList.add("visto"),
    });

    boton.addEventListener("click", alPulsar);

    // Limpieza de lo que GSAP no conoce
    return () => boton.removeEventListener("click", alPulsar);
  }, contenedor);
}

const ctx = montarAnimaciones(document.querySelector("#seccion"));

// En el desmontaje, sea cual sea el mecanismo del framework:
// ctx.revert();
