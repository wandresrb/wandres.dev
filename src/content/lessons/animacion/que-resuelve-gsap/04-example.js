// Un objeto plano. No hay DOM por ningun lado.
const estado = { progreso: 0, hue: 200 };

gsap.to(estado, {
  progreso: 100,
  hue: 340,
  duration: 2,
  ease: 'power2.inOut',
  onUpdate() {
    ctx.fillStyle = `hsl(${estado.hue} 70% 55%)`;
    dibujarBarra(ctx, estado.progreso);
  },
});
