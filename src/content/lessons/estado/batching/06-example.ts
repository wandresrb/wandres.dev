let profundidad = 0
const pendientes = new Set()

function batch(fn) {
  profundidad++
  try {
    fn()                       // las escrituras de fn solo apilan en pendientes
  } finally {
    profundidad--
    if (profundidad === 0) drenar()   // solo el batch mas externo propaga
  }
}
function marcarSucio(nodo) {
  pendientes.add(nodo)
  if (profundidad === 0) drenar()      // sin batch abierto: propaga al instante
}
function drenar() {
  const cono = ordenarPorAltura(pendientes)  // orden topologico
  pendientes.clear()
  for (const n of cono) n.recalcular()
  correrEfectos()                      // los efectos, una vez, al final
}
