let profundidad = 0
const pendientes = new Set<Nodo>()

function batch<T>(fn: () => T): T {
  profundidad++
  try { return fn() }
  finally { if (--profundidad === 0) drenar() }
}

function marcarSucio(n: Nodo): void {
  pendientes.add(n)                    // el Set deduplica escrituras repetidas
  if (profundidad === 0) drenar()      // sin lote abierto se propaga al instante
}

function drenar(): void {
  const cono = ordenarPorAltura(pendientes)  // orden topologico
  pendientes.clear()
  for (const n of cono) n.recalcular()
  correrEfectos()                            // una sola tanda, con valores finales
}
