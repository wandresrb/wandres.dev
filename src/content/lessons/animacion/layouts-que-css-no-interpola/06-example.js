const tarjeta = document.querySelector(".tarjeta-3");

tarjeta.addEventListener("click", () => {
  const estado = Flip.getState(tarjeta, { props: "borderRadius,backgroundColor" });

  tarjeta.classList.toggle("detalle");

  Flip.from(estado, {
    duration: 0.55,
    ease: "power3.inOut",
    absolute: true,
    zIndex: 100,
    onComplete: () => tarjeta.classList.toggle("listo"),
  });
});
