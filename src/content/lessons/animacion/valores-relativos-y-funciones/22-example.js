// Cada elemento vuela hacia el centro del contenedor.
// getBoundingClientRect se llama una vez por elemento, no por frame.
const caja = contenedor.getBoundingClientRect();
gsap.to('.pieza', {
x: (i, el) => caja.left + caja.width / 2 - el.getBoundingClientRect().left,
y: (i, el) => caja.top + caja.height / 2 - el.getBoundingClientRect().top,
duration: 0.8,
ease: 'power3.inOut',
});
