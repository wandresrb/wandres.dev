// Antes: el ambito anidado era la unica forma de acotar la vida del puntero
let total = numeros.withUnsafeBufferPointer { buf -> Double in
    var t = 0.0
    for x in buf { t += x }
    return t                 // si devolvieras buf, compilaria y seria un desastre
}
