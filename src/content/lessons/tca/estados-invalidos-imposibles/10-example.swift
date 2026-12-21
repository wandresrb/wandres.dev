struct ListaNoVacia<Elemento>: Equatable where Elemento: Equatable {
  let primero: Elemento
  let resto: [Elemento]

  init?(_ elementos: [Elemento]) {
    guard let primero = elementos.first else { return nil }
    self.primero = primero
    self.resto = Array(elementos.dropFirst())
  }
}
