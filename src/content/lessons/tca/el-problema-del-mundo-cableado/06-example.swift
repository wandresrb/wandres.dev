// Inyeccion manual: correcta en teoria, insostenible en la practica
struct AppFeature {
  let api: ClienteAPI
  let reloj: any Clock<Duration>
  let uuid: () -> UUID
  // y ahora hay que pasarlas a cada hijo, y el hijo a cada nieto...
}

// Cinco niveles mas abajo, la hoja que de verdad las usa
struct DetalleArticulo {
  let api: ClienteAPI          // le llego atravesando cuatro reducers
  let reloj: any Clock<Duration>
}
