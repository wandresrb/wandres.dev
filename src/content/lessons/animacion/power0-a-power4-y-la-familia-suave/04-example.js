// Entrada.
gsap.from('.modal', { y: 40, autoAlpha: 0, duration: 0.45, ease: 'power2.out' });

// Salida, mas rapida y con la curva contraria.
gsap.to('.modal', { y: 30, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });

// Recolocacion dentro de la pantalla.
gsap.to('.tarjeta', { x: 240, duration: 0.6, ease: 'power2.inOut' });
