// Muévelo 20 pixeles mas a la derecha de donde este.
gsap.to('.caja', { x: '+=20', duration: 0.3 });

// Suma media vuelta a la rotacion actual.
gsap.to('.rueda', { rotation: '+=180', duration: 0.6 });
