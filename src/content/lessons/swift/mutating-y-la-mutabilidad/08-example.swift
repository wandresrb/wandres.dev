struct Caja { var pila = Pila() }
let caja = Caja()
// caja.pila.mete(1)   // ERROR: la constancia es transitiva hacia dentro

func procesar(_ p: Pila) {
    // p.mete(1)       // ERROR: los parámetros son constantes salvo que sean inout
}
