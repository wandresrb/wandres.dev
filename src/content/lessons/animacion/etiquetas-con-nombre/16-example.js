function construirPresentacion() {
  const tl = gsap.timeline({ paused: true });

  ['uno', 'dos', 'tres'].forEach((nombre, i) => {
    tl.addLabel(nombre)
      .from(`.diapositiva-${i + 1}`, { autoAlpha: 0, y: 40, duration: 0.6 })
      .addPause();
  });

  return tl;
}

const presentacion = construirPresentacion();
document.addEventListener('click', () => presentacion.play());
