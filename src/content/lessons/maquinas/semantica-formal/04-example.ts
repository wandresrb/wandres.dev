// El invariante que sobrevive a cualquier API:
// una funcion total y determinista entre configuraciones estables.
type Semantica = (
  configuracion: ConjuntoDeEstados,
  evento: Evento,
) => { siguiente: ConjuntoDeEstados; acciones: Accion[] }

// Total: definida para todo par configuracion-evento, aunque el
// resultado sea quedarse donde estaba y no producir accion alguna.
// Determinista: dos invocaciones con los mismos argumentos
// devuelven exactamente lo mismo, hoy y dentro de diez anios.
