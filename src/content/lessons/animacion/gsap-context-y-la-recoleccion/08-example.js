const ctx = gsap.context((self) => {
  gsap.from(".panel", { autoAlpha: 0, duration: 0.6 });

  // Registrar un metodo que se podra llamar despues
  self.add("resaltar", (elemento) => {
    gsap.to(elemento, { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1 });
  });
}, contenedor);

// Cualquier animacion creada aqui SI queda recogida por el contexto
document.querySelectorAll(".fila").forEach((fila) => {
  fila.addEventListener("mouseenter", () => ctx.resaltar(fila));
});
