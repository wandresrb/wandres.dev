// Delegacion: la maquina de colecciones del sistema gestiona el ciclo de vida
List(articulos) { articulo in
    FilaArticulo(articulo: articulo)
}

// Construccion propia: creacion diferida, sin reciclaje ni comportamiento heredado
ScrollView {
    LazyVStack(alignment: .leading, spacing: 12) {
        ForEach(articulos) { articulo in
            FilaArticulo(articulo: articulo)
        }
    }
    .padding(.horizontal)
}
