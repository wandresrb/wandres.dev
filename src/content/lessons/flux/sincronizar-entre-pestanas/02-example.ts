const canal = new BroadcastChannel('estado-app')
const PROPAGABLES = new Set(['sesion/cerrada', 'ajustes/temaCambiado', 'carrito/anadido'])

export const sincronizarPestanas: Middleware = (store) => {
  canal.onmessage = (e) => {
    // Se marca el origen para que el propio middleware no lo reenvie.
    store.dispatch({ ...e.data, meta: { ...e.data.meta, remota: true } })
  }
  return (next) => (accion) => {
    const resultado = next(accion)
    if (PROPAGABLES.has(accion.type) && !accion.meta?.remota) {
      canal.postMessage({ type: accion.type, payload: accion.payload, meta: { emitida: Date.now() } })
    }
    return resultado
  }
}
