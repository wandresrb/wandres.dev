final class Nodo { var valor: Int = 0 }

// Sin optimizar, cada acceso a n dentro del bucle puede generar
// una retencion y una liberacion. Con el objeto probadamente vivo
// durante todo el ambito, el optimizador borra el par entero.
func sumar(_ n: Nodo, _ veces: Int) -> Int {
    var acc = 0
    for _ in 0..<veces { acc &+= n.valor }
    return acc
}
