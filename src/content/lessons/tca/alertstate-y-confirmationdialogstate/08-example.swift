state.destino = .dialogo(
  ConfirmationDialogState {
    TextState("Que quieres hacer con el articulo")
  } actions: {
    ButtonState(action: .duplicar) { TextState("Duplicar") }
    ButtonState(action: .archivar) { TextState("Archivar") }
    ButtonState(role: .destructive, action: .borrar) { TextState("Borrar") }
    ButtonState(role: .cancel) { TextState("Cancelar") }
  }
)
