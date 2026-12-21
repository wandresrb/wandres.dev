struct Descriptor: ~Copyable {
    private let fd: Int32
    consuming func cerrar() { /* close(fd); */ discard self }
    deinit { /* close(fd) */ }
}

let a = Descriptor(fd: 3)
// let b = a   // ERROR: no hay copia posible
a.cerrar()     // consume el valor; una segunda llamada no compila
