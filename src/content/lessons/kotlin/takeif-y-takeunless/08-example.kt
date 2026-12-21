val sesion = Sesion()
    .apply { renovar(); cargarPermisos() }
    .takeIf { it.esValida }
    ?: throw IllegalStateException("no se pudo abrir la sesion")
