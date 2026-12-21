const consulta = matchMedia('(prefers-reduced-motion: reduce)');

let movimientoReducido = consulta.matches;

consulta.addEventListener('change', (e) => {
  movimientoReducido = e.matches;
  aplicarPreferenciaDeMovimiento();
});
