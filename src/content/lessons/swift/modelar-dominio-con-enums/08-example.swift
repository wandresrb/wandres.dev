struct ListaNoVacia<Elemento> {
    let cabeza: Elemento
    let resto: [Elemento]

    init?(_ items: [Elemento]) {
        guard let primero = items.first else { return nil }
        cabeza = primero
        resto = Array(items.dropFirst())
    }
}
