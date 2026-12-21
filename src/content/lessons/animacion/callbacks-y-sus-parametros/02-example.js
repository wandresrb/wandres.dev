gsap.to('.caja', {
  x: 400,
  duration: 1,
  repeat: 2,
  onStart:    () => console.log('empieza'),
  onUpdate:   () => {},
  onRepeat:   () => console.log('otra vuelta'),
  onComplete: () => console.log('acabo del todo'),
  onInterrupt:() => console.log('la cortaron'),
});
