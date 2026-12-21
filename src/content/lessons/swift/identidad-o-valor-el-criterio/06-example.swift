final class Fichero {
    private let descriptor: Int32
    init(_ d: Int32) { descriptor = d }
    deinit { /* cerrar el descriptor exactamente una vez */ }
}
