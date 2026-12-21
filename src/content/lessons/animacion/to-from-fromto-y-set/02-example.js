// Llevalo a 300 px a la derecha.
gsap.to('.caja', { x: 300, duration: 1 });

// Que venga desde 300 px a la derecha hasta donde ya esta.
gsap.from('.caja', { x: 300, duration: 1 });

// De aqui hasta alli, sin leer nada del DOM.
gsap.fromTo('.caja', { x: -100, opacity: 0 }, { x: 0, opacity: 1, duration: 1 });

// Ponlo ahi ahora mismo.
gsap.set('.caja', { x: 0, opacity: 1 });
