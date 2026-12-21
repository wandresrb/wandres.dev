class ClienteHeredado(private val impl: ApiBloqueante) {
    private val despacho = Dispatchers.IO.limitedParallelism(8)

    suspend fun consultar(clave: String): Registro = withContext(despacho) {
        runInterruptible { impl.consultarBloqueante(clave) }
    }
}
