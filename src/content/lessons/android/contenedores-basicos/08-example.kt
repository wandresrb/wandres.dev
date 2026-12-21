// Una barra tipica: contenido a la izquierda, acciones a la derecha,
// sin arreglos especiales y con un unico nodo contenedor.
Row(verticalAlignment = Alignment.CenterVertically) {
    Text(titulo)
    Spacer(Modifier.weight(1f))   // el hueco flexible empuja lo que sigue
    AccionCompartir()
    AccionMenu()
}
