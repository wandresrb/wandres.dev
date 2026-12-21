enum Evento {
    case toque(x: Int, y: Int)
    case tecla(Character, modificadores: Set<String>)
    case cierre(codigo: Int?)
}

switch evento {
case .toque(0, 0):                          // patron de caso + patrones de expresion
    print("origen")
case .toque(let x, let y) where x == y:     // enlace + refinamiento
    print("diagonal en \(x)")
case .tecla(let c, _):                      // comodin: no me importa
    print("tecla \(c)")
case .cierre(let codigo?):                  // patron opcional: solo si NO es nil
    print("cierre con \(codigo)")
case .cierre(nil):
    print("cierre limpio")
default:
    break
}
