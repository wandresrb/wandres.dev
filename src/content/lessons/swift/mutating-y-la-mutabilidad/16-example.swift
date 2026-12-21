struct Puntero {
    let destino: Referencia
    var valor: Int {
        get { destino.valor }
        nonmutating set { destino.valor = newValue }   // no modifica el struct
    }
}
