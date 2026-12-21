const estado = Flip.getState(".tarjeta", {
  props: "backgroundColor,color,borderRadius",
});

tarjeta.classList.toggle("destacada");

Flip.from(estado, { duration: 0.5 });
