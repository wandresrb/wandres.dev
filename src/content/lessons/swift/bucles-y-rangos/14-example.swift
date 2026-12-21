busqueda: for fila in 0..<alto {
    for columna in 0..<ancho {
        if tablero[fila][columna] == objetivo {
            print("hallado en \(fila), \(columna)")
            break busqueda            // sale de los DOS bucles
        }
        if columna == saltar {
            continue busqueda         // pasa a la siguiente fila
        }
    }
}
