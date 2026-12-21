protocol Puntuable { var puntos: Int { get } }
struct Jugada: Puntuable { let puntos: Int }

func totalGenerico<T: Puntuable>(_ xs: [T]) -> Int {
    xs.reduce(0) { $0 + $1.puntos }
}

func totalExistencial(_ xs: [any Puntuable]) -> Int {
    xs.reduce(0) { $0 + $1.puntos }
}
