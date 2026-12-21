private enum CancelID { case busqueda }

case .binding(\.termino):
  guard state.termino.count >= 3 else {
    state.resultados = []
    return .cancel(id: CancelID.busqueda)
  }
  return .run { [termino = state.termino] send in
    await send(.resultadosLlegaron(try await self.api.buscar(termino)))
  }
  .debounce(id: CancelID.busqueda, for: .milliseconds(300), scheduler: self.reloj)
