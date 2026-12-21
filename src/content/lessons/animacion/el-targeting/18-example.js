const estado = { valor: 0 };

gsap.to(estado, {
  valor: 87,
  duration: 1.6,
  ease: 'power2.out',
  onUpdate() {
    contador.textContent = Math.round(estado.valor) + '%';
  },
});
