const color = gsap.utils.interpolate('#89b4fa', '#f38ba8');

gsap.ticker.add(() => {
  barra.style.backgroundColor = color(progresoActual);
});
