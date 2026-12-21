// El scroll vertical, de 0 a 1200 px, se traduce en una rotacion de 0 a 45 grados,
// sin pasarse aunque el usuario siga bajando.
const aRotacion = gsap.utils.pipe(
  gsap.utils.clamp(0, 1200),
  gsap.utils.mapRange(0, 1200, 0, 45),
);

gsap.ticker.add(() => {
  gsap.set('.aguja', { rotation: aRotacion(window.scrollY) });
});
