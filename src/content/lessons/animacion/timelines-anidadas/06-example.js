function revelar(elementos, { desde = 30, escalonado = 0.08 } = {}) {
  const tl = gsap.timeline();
  tl.from(elementos, {
    y: desde,
    autoAlpha: 0,
    duration: 0.6,
    stagger: escalonado,
    ease: 'power2.out',
  });
  return tl;
}

const maestra = gsap.timeline();
maestra
  .add(revelar(q('.fila-1 .celda')))
  .add(revelar(q('.fila-2 .celda'), { desde: 50 }), '<0.2')
  .add(revelar(q('.fila-3 .celda'), { escalonado: 0.15 }), '<0.2');
