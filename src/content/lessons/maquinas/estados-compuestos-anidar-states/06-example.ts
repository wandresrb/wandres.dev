// La definicion tiene rutas fijas; el snapshot tiene un camino que varia.
compra.states.pago.states.rechazado.id   // 'compra.pago.rechazado' (definicion)
actor.getSnapshot().value                // { pago: 'rechazado' }   (ejecucion)
