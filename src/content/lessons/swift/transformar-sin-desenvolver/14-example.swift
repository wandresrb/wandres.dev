if carrito?.vaciar() != nil {
    print("el carrito existía y se vació")
}

inventario["manzanas"]?.append(contentsOf: nuevas)   // no hace nada si no hay clave
