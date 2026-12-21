function vigilarRatio(alCambiar) {
  let mq;
  function registrar() {
    mq?.removeEventListener('change', manejar);
    mq = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    mq.addEventListener('change', manejar, { once: true });
  }
  function manejar() { alCambiar(devicePixelRatio); registrar(); }
  registrar();
  return () => mq?.removeEventListener('change', manejar);
}

vigilarRatio(() => redimensionarYRedibujar());
