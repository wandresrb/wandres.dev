@Dependency(\.uuid) var uuid

case .anadirTocado:
  state.filas.append(Fila.State(id: self.uuid(), texto: ""))
  return .none

case let .llegoDelServidor(remotas):
  for remota in remotas {
    state.filas.updateOrAppend(Fila.State(remota))  // alta o actualización
  }
  return .none
