// El movimiento principal.
gsap.to(texto, { duration: 5, x: 600, ease: 'slow(0.5, 0.8)' });

// La opacidad acompanante: misma duracion, mismo ease, yoyoMode a true.
gsap.from(texto, { duration: 5, opacity: 0, ease: 'slow(0.5, 0.8, true)' });
