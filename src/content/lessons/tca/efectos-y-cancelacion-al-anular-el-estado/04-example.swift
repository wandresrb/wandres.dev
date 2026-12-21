private enum CancelID { case sincronizacion }

case .editarTocado:
  state.edicion = Edicion.State(texto: state.titulo)
  return .run { send in
    for await evento in self.sincronizador.eventos() {
      await send(.edicion(.presented(.eventoRemoto(evento))))
    }
  }
  .cancellable(id: CancelID.sincronizacion)

case .edicion(.dismiss):
  return .cancel(id: CancelID.sincronizacion)
