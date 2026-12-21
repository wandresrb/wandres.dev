// La anotacion la escribes tu, con retencion de fuente
@Target(AnnotationTarget.CLASS)
@Retention(AnnotationRetention.SOURCE)
annotation class Constructible

// Y un procesador la lee en compilacion para emitir, por cada clase marcada,
// el codigo que tu habrias escrito a mano y que la reflexion habria
// improvisado en cada arranque
@Constructible
data class Pedido(val id: Long, val cliente: String)
