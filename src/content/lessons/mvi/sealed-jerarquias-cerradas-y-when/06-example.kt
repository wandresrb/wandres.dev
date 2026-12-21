fun render(contenido: Contenido): Pantalla = when (contenido) {
    Contenido.Cargando    -> Pantalla.Spinner
    is Contenido.Error    -> Pantalla.Aviso(contenido.mensaje)
    is Contenido.Lista    -> Pantalla.Filas(contenido.tareas)
}
