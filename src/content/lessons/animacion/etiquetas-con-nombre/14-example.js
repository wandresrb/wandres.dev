const tl = gsap.timeline();

tl.from('.paso1', { autoAlpha: 0, duration: 0.6 })
  .addPause()                                        // espera aqui
  .from('.paso2', { autoAlpha: 0, duration: 0.6 })
  .addPause('+=0', () => mostrarBoton('continuar'))   // y avisa al parar
  .from('.paso3', { autoAlpha: 0, duration: 0.6 });

// Y para continuar, simplemente:
boton.addEventListener('click', () => tl.play());
