final class Contador {
  var valor = 0
  var alCambiar: (() -> Void)?

  func configurar() {
    alCambiar = {
      valor += 1      // esto es self.valor: captura `self`
    }
  }
}
