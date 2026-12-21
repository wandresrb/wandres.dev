data class Paso(val estado: BusquedaState, val efecto: Efecto?)

sealed interface Efecto {
    data class Buscar(val consulta: String) : Efecto
    data object CancelarBusqueda : Efecto
}

fun reducir(estado: BusquedaState, intent: BusquedaIntent): Paso = when (intent) {
    is BusquedaIntent.ConsultaEnviada -> Paso(
        estado = estado.copy(consulta = intent.texto, fase = Fase.Cargando),
        efecto = Efecto.Buscar(intent.texto),
    )
    is BusquedaIntent.RespuestaRecibida -> Paso(
        estado = estado.aplicar(intent.respuesta),
        efecto = null,
    )
}
