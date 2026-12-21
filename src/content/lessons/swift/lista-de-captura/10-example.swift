final class Sesion {
  private var cierre: (() -> Void)!

  init() {
    // El closure es propiedad de self y no puede sobrevivirle
    cierre = { [unowned self] in self.limpiar() }
  }

  func limpiar() { }
}
