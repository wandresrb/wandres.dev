private enum CancelID: Hashable { case carga(Fila.State.ID) }

case let .fila(id, .aparecer):
  return .run { send in
    await send(.fila(id, .datos(try await cliente.detalle(id))))
  }
  .cancellable(id: CancelID.carga(id))
