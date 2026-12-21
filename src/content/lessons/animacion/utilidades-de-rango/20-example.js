const ease = gsap.parseEase('power2.out');

function opacidadPorDistancia(distancia) {
  const t = gsap.utils.clamp(0, 1, gsap.utils.normalize(0, 300, distancia));
  return 1 - ease(t);
}
