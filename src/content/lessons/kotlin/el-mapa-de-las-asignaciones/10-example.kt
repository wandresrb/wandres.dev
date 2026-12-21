fun sumaLenta(datos: IntArray, criterio: (Int) -> Boolean): Int {
    var total = 0
    for (v in datos) if (criterio(v)) total += v   // empaqueta v en cada vuelta
    return total
}

inline fun sumaRapida(datos: IntArray, criterio: (Int) -> Boolean): Int {
    var total = 0
    for (v in datos) if (criterio(v)) total += v   // el cuerpo se copia: cero objetos
    return total
}
