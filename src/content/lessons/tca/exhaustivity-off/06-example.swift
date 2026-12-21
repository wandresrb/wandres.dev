// Estas herramientas son explícitas: dicen en el propio test que renuncias a algo
await store.send(\.view.cerrarSesionPulsado)
await store.skipReceivedActions()   // vacía la cola sin afirmar nada
await store.skipInFlightEffects()   // da por buenas las tareas que siguen vivas
await store.finish()                // o al contrario: espera a que terminen de verdad
store.assert {                      // afirma el estado acumulado sin enviar nada
  $0.sesion = nil
}
