// Tres contadores bastan para diagnosticar toda una pantalla.
let despachos = 0, ejecuciones = 0, recomputos = 0

const medir = () => (next) => (accion) => { despachos += 1; return next(accion) }
// ejecuciones se incrementa en el cuerpo del selector,
// recomputos dentro de la funcion de resultado del selector memoizado.
