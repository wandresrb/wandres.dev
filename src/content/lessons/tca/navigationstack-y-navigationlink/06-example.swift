Button("Continuar") {
  store.send(.continuarPulsado)
}
.disabled(store.formulario.estaVacio)
