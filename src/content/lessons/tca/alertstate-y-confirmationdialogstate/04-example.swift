extension AlertState where Action == Cuenta.Action.Alerta {
  static let confirmarBorrado = Self {
    TextState("Borrar la cuenta")
  } actions: {
    ButtonState(role: .destructive, action: .confirmarBorrado) {
      TextState("Borrar")
    }
    ButtonState(role: .cancel) {
      TextState("Cancelar")
    }
  } message: {
    TextState("Se perderan todos los datos y la operacion no se puede deshacer.")
  }
}
