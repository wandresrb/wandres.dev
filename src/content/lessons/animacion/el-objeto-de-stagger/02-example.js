// Hueco fijo: 20 elementos tardan 1.9 s en arrancar todos.
gsap.to('.item', { autoAlpha: 1, duration: 0.4, stagger: { each: 0.1 } });

// Total fijo: 20 o 200 elementos, el ultimo siempre arranca en el segundo 1.
gsap.to('.item', { autoAlpha: 1, duration: 0.4, stagger: { amount: 1 } });
