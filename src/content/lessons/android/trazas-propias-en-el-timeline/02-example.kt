import androidx.tracing.trace

suspend fun cargarPantalla(id: String): EstadoUi {
    val crudo = trace("pantalla:red") { api.obtener(id) }
    val entidad = trace("pantalla:mapeo") { mapeador.aEntidad(crudo) }
    trace("pantalla:persistencia") { dao.guardar(entidad) }
    return trace("pantalla:estado") { entidad.aEstadoUi() }
}
