// Repite la cascada entera cuando todos han acabado.
gsap.to('.caja', { y: 100, duration: 0.5, stagger: 0.1, repeat: -1 });

// Cada caja repite por su cuenta, manteniendo el desfase inicial.
gsap.to('.caja', { y: 100, duration: 0.5, stagger: { each: 0.1, repeat: -1 } });
