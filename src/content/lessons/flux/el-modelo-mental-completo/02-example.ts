// El ciclo entero cabe en veinte lineas y no menciona ningun framework.
type Accion = { type: string; payload?: unknown }
type Reducer<S> = (estado: S, accion: Accion) => S

function crearStore<S>(reducer: Reducer<S>, inicial: S) {
  let estado = inicial
  const oyentes = new Set<() => void>()
  return {
    getState: () => estado,
    dispatch(accion: Accion) {
      estado = reducer(estado, accion) // 1. decision pura
      oyentes.forEach((f) => f())      // 2. notificacion a todos
      return accion
    },
    subscribe(f: () => void) {
      oyentes.add(f)
      return () => oyentes.delete(f)   // 3. limpieza obligatoria
    },
  }
}
