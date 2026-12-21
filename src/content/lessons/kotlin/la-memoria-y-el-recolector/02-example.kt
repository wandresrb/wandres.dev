// Modelo antiguo, hoy eliminado. Se documenta para poder leer codigo de la epoca.
val config = Configuracion(url = "https://api.ejemplo.com")
config.freeze()                       // transitivo e irreversible
worker.execute(TransferMode.SAFE, { config }) { c -> descargar(c.url) }

val estado = AtomicReference(EstadoInicial().freeze())   // unica mutacion permitida
