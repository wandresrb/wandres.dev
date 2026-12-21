const observador = new ResizeObserver((entradas) => {
  let compensacion = 0;
  const arriba = contenedor.scrollTop;

  for (const entrada of entradas) {
    const i = Number(entrada.target.dataset.indice);
    // borderBoxSize incluye borde y padding, que es lo que ocupa
    // realmente en el flujo. contentRect no los incluye.
    const alto = entrada.borderBoxSize?.[0]?.blockSize
              ?? entrada.contentRect.height;
    if (Math.abs(alto - indice.alto[i]) < 0.5) continue;

    const posicion = indice.offset(i);
    const delta = indice.fijar(i, alto);
    // Si la fila corregida esta por encima de lo que el usuario mira,
    // todo lo visible acaba de desplazarse ese delta.
    if (posicion < arriba) compensacion += delta;
  }

  espaciador.style.height = indice.total() + 'px';
  if (compensacion !== 0) contenedor.scrollTop = arriba + compensacion;
  reposicionar();
});
