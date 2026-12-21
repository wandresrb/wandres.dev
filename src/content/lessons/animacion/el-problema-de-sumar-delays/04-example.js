const tl = gsap.timeline();

tl.to('.logo',    { autoAlpha: 1, duration: 0.6 })
  .to('.titular', { y: 0, autoAlpha: 1, duration: 0.8 })
  .to('.texto',   { y: 0, autoAlpha: 1, duration: 0.8 })
  .to('.boton',   { scale: 1, autoAlpha: 1, duration: 0.5 });
