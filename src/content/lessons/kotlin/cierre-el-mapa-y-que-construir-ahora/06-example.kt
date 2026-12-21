// La version manual que estas dos caracteristicas sustituyen.
class SesionManual {
    private val _eventos = MutableSharedFlow<Evento>()
    val eventos: SharedFlow<Evento> get() = _eventos

    fun registrar(tipo: String, reloj: Reloj) {      // la capacidad viaja en la firma
        _eventos.tryEmit(Evento(tipo, reloj.ahora()))
    }
}
