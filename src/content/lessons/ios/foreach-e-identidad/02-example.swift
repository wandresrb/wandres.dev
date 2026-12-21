struct Articulo: Identifiable {
    let id: UUID           // asignado una vez, al crear el modelo
    var titulo: String
    var leido: Bool
}

// Identidad del dominio: correcta
ForEach(articulos) { articulo in
    FilaArticulo(articulo: articulo)
}

// Identidad por ruta de clave: correcta si esa propiedad es unica y estable
ForEach(articulos, id: \.slug) { articulo in
    FilaArticulo(articulo: articulo)
}
