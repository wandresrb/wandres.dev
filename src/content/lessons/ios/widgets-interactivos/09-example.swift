// Fragil ante toques repetidos
try Almacen.compartido.alternarCompletada(id)

// Robusto: el resultado no depende de cuantas veces se ejecute
try Almacen.compartido.fijarCompletada(id, valor: nuevoValor)
