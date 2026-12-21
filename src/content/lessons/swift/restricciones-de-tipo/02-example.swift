func describir<T>(_ valor: T) -> String {
    // valor == valor      // error: T no conforma a Equatable
    // valor.description   // error: T no tiene esa propiedad
    "\(valor)"             // esto sí: la interpolación funciona con todo
}
