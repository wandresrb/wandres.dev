// tres formas de romper la regla sin importar nada del paquete de interfaz
interface MalRepositorio {
    suspend fun cargar(): ArticuloDto             // fuga del contrato del servidor
    fun mensajeDeError(ctx: Context): String      // conoce recursos y textos
    fun observar(oyente: (Articulo) -> Unit)      // el control sube en lugar de bajar
}
