gsap.to('.caja', {
  // Instrucciones para el motor.
  duration: 1.2,
  ease: 'power3.out',
  delay: 0.2,
  repeat: 2,
  yoyo: true,
  onComplete: limpiar,

  // Propiedades que se animan.
  x: 400,
  rotation: 180,
  backgroundColor: '#89b4fa',
  borderRadius: '50%',
});
