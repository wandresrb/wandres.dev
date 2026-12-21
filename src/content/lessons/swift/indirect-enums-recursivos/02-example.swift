enum Lista {
    case vacia
    case nodo(Int, Lista)     // error: value type has infinite size
}
