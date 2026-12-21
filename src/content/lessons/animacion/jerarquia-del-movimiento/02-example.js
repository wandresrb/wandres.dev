const PASO = 40;
const MAX_ESCALONADOS = 6;

elementos.forEach((el, i) => {
  const retardo = Math.min(i, MAX_ESCALONADOS) * PASO;
  el.animate(
    [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
    { duration: 250, delay: retardo, easing: "cubic-bezier(0, 0, 0.2, 1)", fill: "both" }
  );
});
