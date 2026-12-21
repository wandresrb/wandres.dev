class NotaRepository(private val dao: NotaDao) {

    suspend fun cargar(id: Long): Nota? = dao.porId(id)   // no bloquea el llamante
}
