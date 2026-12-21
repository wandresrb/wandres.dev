// Los mismos cuatro numeros que usarias en CSS.
CustomEase.create('salida', '0.16, 1, 0.3, 1');
gsap.to(elemento, { y: 0, duration: 0.6, ease: 'salida' });
