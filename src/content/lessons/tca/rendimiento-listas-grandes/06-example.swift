// Rehace la estructura completa: lineal, y todos los elementos cuentan como cambiados
state.filas = IdentifiedArrayOf(uniqueElements: state.filas.map { fila in
  var copia = fila
  copia.visto = true
  return copia
})

// Mutación dirigida: toca exactamente a quien hay que tocar
for id in state.pendientesDeMarcar {
  state.filas[id: id]?.visto = true
}
