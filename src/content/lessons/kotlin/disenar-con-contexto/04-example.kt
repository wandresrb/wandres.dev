// Dependencia de identidad: vive con el objeto, va por constructor
class ServicioPedidos(private val repo: RepositorioPedidos) {

    // Dependencia de region: vive con la llamada, va por contexto
    context(tx: Transaccion, log: Logger)
    fun confirmar(id: String): Confirmacion {
        log.info("confirmando $id")
        return tx.dentro { repo.marcarConfirmado(id) }
    }
}
