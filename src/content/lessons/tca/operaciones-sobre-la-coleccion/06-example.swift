case let .mover(origen, destino):
  state.filas.move(fromOffsets: origen, toOffset: destino)
  return .run { [filas = state.filas] _ in
    try await self.almacen.guardarOrden(filas.map(\.id))
  }

case .ordenarCompletadasAlFinal:
  state.filas.sort { !$0.completada && $1.completada }
  return .none
