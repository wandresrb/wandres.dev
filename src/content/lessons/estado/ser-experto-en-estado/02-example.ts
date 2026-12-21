let observadorActual: (() => void) | null = null

function signal<T>(valor: T) {
  const suscriptores = new Set<() => void>()
  return {
    get() {
      if (observadorActual) suscriptores.add(observadorActual)
      return valor
    },
    set(nuevo: T) {
      valor = nuevo
      for (const s of suscriptores) s()
    },
  }
}

function effect(fn: () => void) {
  observadorActual = fn
  fn() // al ejecutarse, cada get() de dentro se autosuscribe
  observadorActual = null
}
