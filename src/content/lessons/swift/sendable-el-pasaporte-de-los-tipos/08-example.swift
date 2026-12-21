func programar(_ trabajo: @Sendable @escaping () -> Void) { ... }

let modelo = ModeloMutable()
programar { modelo.actualizar() }   // error: la captura no es Sendable
