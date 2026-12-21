// despues: una rama por estado, sin orden implicito y sin nulos
when (state) {
    Cargando -> mostrarSpinner()
    Vacio -> mostrarVacio()
    is Contenido -> mostrar(state.datos)
    is Fallo -> mostrarError(state.causa, state.reintentable)
}
