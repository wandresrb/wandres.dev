// Identidad del elemento, posicion como dato secundario
ForEach(Array(articulos.enumerated()), id: \.element.id) { posicion, articulo in
    FilaArticulo(articulo: articulo)
        .background(posicion.isMultiple(of: 2) ? Color.clear : Color.gray.opacity(0.06))
}
