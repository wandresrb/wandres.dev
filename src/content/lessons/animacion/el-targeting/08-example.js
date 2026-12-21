const camara = { x: 0, y: 3, zoom: 1 };

gsap.to(camara, {
  zoom: 2.4,
  y: 8,
  duration: 2,
  ease: 'power2.inOut',
  onUpdate: () => aplicarCamara(camara),
});
