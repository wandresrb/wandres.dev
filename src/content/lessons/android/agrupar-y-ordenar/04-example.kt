Card(onClick = { abrir(producto.id) }) {   // fusiona sus descendientes
    Column {
        Text(producto.nombre)
        Text(producto.precioFormateado)
        Text("${producto.resenas} resenas")
    }
}
