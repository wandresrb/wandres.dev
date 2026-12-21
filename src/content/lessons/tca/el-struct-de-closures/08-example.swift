extension ClienteArticulos {
  func conRegistro() -> Self {
    var copia = self
    let cargarOriginal = self.cargar
    copia.cargar = {
      let resultado = try await cargarOriginal()
      print("cargados \(resultado.count) articulos")
      return resultado
    }
    return copia
  }
}
