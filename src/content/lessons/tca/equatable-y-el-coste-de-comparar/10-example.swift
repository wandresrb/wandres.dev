extension Reproductor.State {
  // Se ignora `formaDeOnda` a proposito: son megabytes de muestras
  // que ninguna asercion inspecciona. Ver ADR-114.
  static func == (lhs: Self, rhs: Self) -> Bool {
    lhs.pistaID == rhs.pistaID
      && lhs.posicion == rhs.posicion
      && lhs.reproduciendo == rhs.reproduciendo
  }
}
