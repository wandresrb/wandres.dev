@ObservableState
struct State: Equatable {
  var filas: IdentifiedArrayOf<Fila.State> = []
}

// Direccionar por identidad, no por posición
state.filas[id: id]?.texto = texto

// Alta, baja y consulta
state.filas.append(Fila.State(id: uuid()))
state.filas.remove(id: id)
let sigueViva = state.filas[id: id] != nil

// Sigue siendo una colección ordenada e iterable
for fila in state.filas where !fila.completada { /* ... */ }
