override suspend fun completar(id: TareaId) {
    dao.actualizar(id) { fila -> fila.copy(completada = true, pendiente = true) }
    cola.encolar(OperacionPendiente.Completar(id))
}
