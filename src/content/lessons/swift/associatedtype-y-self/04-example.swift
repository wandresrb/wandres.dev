protocol Duplicable {
    func copia() -> Self              // Self en posicion de salida
}

protocol Combinable {
    func combinar(con otro: Self) -> Self   // Self en posicion de entrada
}
