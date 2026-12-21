// Frenar suavemente hasta la mitad de velocidad.
gsap.to(tl, { timeScale: 0.5, duration: 0.6, ease: 'power2.out' });

// Y acelerar de vuelta.
gsap.to(tl, { timeScale: 1, duration: 0.4 });
