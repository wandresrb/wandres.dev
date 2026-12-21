return .run { send in
  for pagina in 0..<100 {
    try Task.checkCancellation()
    await send(.pagina(try await cliente.pagina(pagina)))
  }
}
.cancellable(id: CancelID.descarga)
