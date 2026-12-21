// Cada vuelta suma 180 grados a la posicion en la que quedo.
gsap.to('.rueda', {
  rotation: '+=180',
  duration: 0.6,
  repeat: -1,
  repeatRefresh: true,
});
