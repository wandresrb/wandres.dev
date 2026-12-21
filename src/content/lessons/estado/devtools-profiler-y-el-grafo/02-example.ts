// Instrumentacion equivalente para un store que no tenga DevTools propias.
function conRegistro<T>(crear: StateCreator<T>): StateCreator<T> {
  return (set, get, api) =>
    crear((parcial, reemplazar, nombre) => {
      const antes = get()
      set(parcial, reemplazar)
      console.groupCollapsed('accion', nombre ?? 'anonima')
      console.log('antes', antes, 'despues', get())
      console.trace('origen de la escritura')
      console.groupEnd()
    }, get, api)
}
