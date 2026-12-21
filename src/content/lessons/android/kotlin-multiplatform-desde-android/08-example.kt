// commonMain: vocabulario de dominio, no de plataforma
interface Notificador {
    suspend fun puedeAvisar(): Boolean
    suspend fun pedirPermisoSiHaceFalta(): Boolean
    suspend fun avisar(aviso: Aviso)
}

// mal: la interfaz filtra el modelo de Android y obliga a iOS a mentir
interface NotificadorFiltrado {
    fun crearCanal(id: String, importancia: Int)
    fun tienePermisoPost13(): Boolean
}
