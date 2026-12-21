// Fuga: la vista decide
Button("Guardar") {
  if store.nombre.isEmpty {
    store.send(.mostrarAlerta("El nombre es obligatorio"))
  } else {
    store.send(.guardar)
  }
}

// Correcto: la vista testifica, el reducer decide
Button("Guardar") { store.send(.guardarPulsado) }
