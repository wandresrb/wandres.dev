const tl = gsap.timeline();

tl.addLabel('intro')                       // al final de lo que haya, que es 0
  .from('.logo', { autoAlpha: 0, duration: 0.8 })
  .addLabel('contenido')                   // al final: en 0.8
  .from('.texto', { y: 30, autoAlpha: 0, duration: 0.6 })
  .addLabel('cierre', '+=0.4')             // 0.4 s despues del final actual
  .to('.todo', { autoAlpha: 0, duration: 0.5 });
