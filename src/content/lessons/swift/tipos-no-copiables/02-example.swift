struct Descriptor: ~Copyable {
    private let fd: Int32
    init(fd: Int32) { self.fd = fd }
    func leer() -> Int { 0 }
}

let a = Descriptor(fd: 3)
let b = a          // esto no copia: mueve. a queda invalido
// _ = a.leer()    // ERROR: uso de un valor ya consumido
_ = b.leer()
