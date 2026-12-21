const [scroll, setScroll] = createSignal(0);

// Barato: reduce miles de posiciones a un tramo discreto.
const seccion = createMemo(() => Math.floor(scroll() / 500));

// Caro: se suscribe a 'seccion', no a 'scroll';
// su cuerpo corre al cambiar de tramo, no en cada pixel.
const resumen = createMemo(() => calcularResumenPesado(seccion()));
