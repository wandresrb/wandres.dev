@Composable
fun Pantalla(state: TareasState) = when (val c = state.contenido) {
    Contenido.Cargando -> Spinner()
    Contenido.Vacio    -> EstadoVacio(onCrear = { /* ... */ })
    is Contenido.Fallo -> Aviso(c.mensaje, mostrarReintento = c.reintentable)
    is Contenido.Lista -> Filas(c.tareas)
}
