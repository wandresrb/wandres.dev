const t = gsap.from('.panel', { autoAlpha: 0, y: 30, duration: 0.6 });

// Detener y dejarlo como estaba antes, sin estilos en linea residuales.
t.revert();
