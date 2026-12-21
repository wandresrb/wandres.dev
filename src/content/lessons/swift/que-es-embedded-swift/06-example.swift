// Se especializa por completo: no queda ni un metadato en el binario
func sumar<T: FixedWidthInteger>(_ v: some Collection<T>) -> T {
    var acc: T = 0
    for x in v { acc &+= x }
    return acc
}

let muestras: [UInt16] = [12, 900, 37]
let total = sumar(muestras)     // se emite solo la version para UInt16
