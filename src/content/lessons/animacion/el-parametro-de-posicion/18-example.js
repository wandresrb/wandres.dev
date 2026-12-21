const tl = gsap.timeline({ defaults: { duration: 0.8, ease: 'power2.out' } });

tl.from('.fondo',   { autoAlpha: 0, duration: 1.2 })
  .from('.logo',    { scale: 0.7, autoAlpha: 0 }, '<40%')   // cuando el fondo lleva el 40%
  .addLabel('texto')                                        // etiqueta en este punto
  .from('.titular', { y: 40, autoAlpha: 0 })
  .from('.linea',   { scaleX: 0, transformOrigin: 'left' }, '<')  // a la vez que el titular
  .from('.parrafo', { y: 24, autoAlpha: 0 }, '>-0.4')       // 0.4 s antes de que acabe la linea
  .from('.boton',   { scale: 0.8, autoAlpha: 0, ease: 'back.out(1.7)' }, '+=0.2')
  .to('.indicador', { autoAlpha: 1 }, 'texto+=0.5');        // relativo a la etiqueta
