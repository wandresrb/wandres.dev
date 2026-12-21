final class Nodo {
    let id: Int
    init(id: Int) { self.id = id }
}

func inspeccionar(_ n: Nodo) { _ = n.id }   // parametro prestado

func demo() {
    let a = Nodo(id: 1)   // el inicializador entrega la instancia con conteo 1
    let b = a             // retain: conteo 2
    inspeccionar(b)       // convencion prestada: no toca el conteo
}                         // dos release al cerrar el ambito: conteo 0
