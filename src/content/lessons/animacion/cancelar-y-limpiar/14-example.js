function montarParalaje(contenedor) {
  const capas = [...contenedor.querySelectorAll('.capa')];
  let objetivo = 0, actual = 0;

  const onScroll = () => { objetivo = contenedor.scrollTop; };
  contenedor.addEventListener('scroll', onScroll, { passive: true });

  const bucle = crearBucle((dt) => {
    actual += (objetivo - actual) * (1 - Math.exp(-8 * dt));
    for (const [i, capa] of capas.entries()) {
      capa.style.transform = `translate3d(0, ${(actual * (i + 1) * -0.1).toFixed(2)}px, 0)`;
    }
  });
  bucle.arrancar();

  return function desmontar() {
    bucle.parar();
    contenedor.removeEventListener('scroll', onScroll);
  };
}
