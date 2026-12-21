const mini = document.querySelector('.miniatura[data-flip-id="foto-7"]');
const grande = document.querySelector('.grande[data-flip-id="foto-7"]');

mini.addEventListener("click", () => {
  const estado = Flip.getState([mini, grande]);

  mini.hidden = true;
  grande.hidden = false;

  Flip.from(estado, {
    duration: 0.6,
    ease: "power3.inOut",
    absolute: true,
    fade: true,
    scale: true,
  });
});
