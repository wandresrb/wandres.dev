// Dos caracteristicas estables en 2.4 conviviendo en una sola clase.
class Sesion {
    val eventos: SharedFlow<Evento>
        field = MutableSharedFlow()

    context(reloj: Reloj)
    fun registrar(tipo: String) {
        eventos.tryEmit(Evento(tipo, reloj.ahora()))
    }
}
