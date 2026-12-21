// Progreso real: no mientas sobre el ritmo.
gsap.to('.barra', { scaleX: fraccion, duration: 0.3, ease: 'none' });

// Contador discreto.
gsap.to(estado, {
  valor: 42,
  duration: 1,
  ease: 'steps(42)',
  onUpdate: () => (salida.textContent = Math.round(estado.valor)),
});
