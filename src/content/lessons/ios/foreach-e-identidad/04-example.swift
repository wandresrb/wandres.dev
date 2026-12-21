// Antipatron: la identidad es la posicion, no el elemento
ForEach(articulos.indices, id: \.self) { indice in
    FilaArticulo(articulo: articulos[indice])
}
