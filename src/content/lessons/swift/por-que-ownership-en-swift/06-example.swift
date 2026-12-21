struct Descriptor {
    let fd: Int32
    func cerrar() { /* close(fd) */ }
}

let a = Descriptor(fd: 3)
let b = a            // copia silenciosa: dos duenos del mismo recurso
a.cerrar()
b.cerrar()           // doble cierre sobre un descriptor ya reasignado
