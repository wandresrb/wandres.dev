enum Lista {
    case vacia
    indirect case nodo(Int, Lista)     // el payload vive en el heap
}

indirect enum Arbol {                  // aplicado a TODOS los casos con payload
    case hoja
    case nodo(valor: Int, izquierda: Arbol, derecha: Arbol)
}
