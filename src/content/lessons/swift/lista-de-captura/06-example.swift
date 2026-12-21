final class Reproductor {
  var titulo = "silencio"
  var alTerminar: (() -> Void)?

  func preparar() {
    alTerminar = {
      print("fin de \(self.titulo)")   // captura fuerte de self
    }
  }

  deinit { print("liberado") }
}

var r: Reproductor? = Reproductor()
r?.preparar()
r = nil        // no imprime "liberado": el ciclo lo impide
