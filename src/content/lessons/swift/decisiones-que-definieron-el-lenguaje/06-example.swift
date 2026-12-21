// Tres decadas de diseno de lenguajes condensadas en dos palabras clave
struct Descriptor: ~Copyable {
    private let fd: Int32
    consuming func cerrar() { close(fd) }
    borrowing func leer() -> Datos { sistema.leer(fd) }
}
// El tipo no se puede duplicar, el cierre consume el valor
// y el compilador garantiza que nadie lo usa despues.
