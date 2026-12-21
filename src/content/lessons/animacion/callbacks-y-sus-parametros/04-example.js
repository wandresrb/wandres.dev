gsap.to('.item', {
  autoAlpha: 0,
  duration: 0.4,
  onComplete: registrar,
  onCompleteParams: ['salida', 42],
});

function registrar(fase, id) {
  console.log(fase, id);   // "salida" 42
}
