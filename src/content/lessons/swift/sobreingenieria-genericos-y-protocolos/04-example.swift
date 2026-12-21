// Generico degenerado: T siempre es Registro
struct Almacen<T: Codable & Identifiable> {
    func todos() -> [T] { /* ... */ }
}
let a = Almacen<Registro>()      // y no hay ninguna otra instanciacion
