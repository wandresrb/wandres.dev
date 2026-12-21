struct Registro: ~Copyable {
    let bytes: UnsafeMutableRawBufferPointer
}

func inspeccionar(_ r: borrowing Registro) -> Int { r.bytes.count }
func archivar(_ r: consuming Registro) { /* se queda con el */ }

func uso(_ r: consuming Registro) {
    _ = inspeccionar(r)   // prestamo: r sigue siendo mio
    archivar(r)           // transferencia: aqui termina mi derecho
    // inspeccionar(r)    // ERROR: r ya fue consumido
}
