// El usuario abre: la energia llego con el clic.
gsap.from('.modal', { y: 30, autoAlpha: 0, duration: 0.4, ease: 'power2.out' });

// El usuario cierra: el modal se marcha.
gsap.to('.modal', { y: 20, autoAlpha: 0, duration: 0.28, ease: 'power2.in' });
