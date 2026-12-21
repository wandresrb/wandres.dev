tarjeta.addEventListener("pointerenter", () => {
  tarjeta.style.willChange = "transform";
});

tarjeta.addEventListener("pointerleave", () => {
  // Espera a que termine la transicion antes de soltar la capa.
  tarjeta.addEventListener("transitionend", () => {
    tarjeta.style.willChange = "auto";
  }, { once: true });
});
