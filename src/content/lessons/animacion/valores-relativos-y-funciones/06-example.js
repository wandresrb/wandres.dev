// Un numero aleatorio distinto para cada elemento, entre -100 y 100.
gsap.to('.particula', { x: 'random(-100, 100)', duration: 1 });

// Con incremento: solo multiplos de 5.
gsap.to('.particula', { x: 'random(-100, 100, 5)', duration: 1 });

// Elegir de una lista.
gsap.to('.particula', { backgroundColor: 'random([#f38ba8, #a6e3a1, #89b4fa])', duration: 1 });
