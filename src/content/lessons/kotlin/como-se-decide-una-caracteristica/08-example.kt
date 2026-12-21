// La deprecacion como contrato, con la migracion incluida en la anotacion.
@Deprecated(
    message = "Usa transferir con el nuevo parametro de contexto",
    replaceWith = ReplaceWith("transferir(origen, destino, importe)"),
    level = DeprecationLevel.WARNING
)
fun transferirAntiguo(origen: Cuenta, destino: Cuenta, importe: Dinero) { }
