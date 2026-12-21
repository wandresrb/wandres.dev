func acumular(_ base: [Int]) -> [Int] {
    var salida = base          // O(1): el bufer queda compartido
    for x in base {
        salida.append(x * 2)   // la primera iteracion duplica el bufer entero
    }
    return salida
}
