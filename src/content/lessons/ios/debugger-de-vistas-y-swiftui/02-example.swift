// Identidad inestable: el estado interno de cada fila se pierde al reordenar
ForEach(Array(items.enumerated()), id: \.offset) { _, item in
    Fila(item: item)
}

// Identidad estable: el nodo sobrevive a reordenaciones e inserciones
ForEach(items, id: \.id) { item in
    Fila(item: item)
}
