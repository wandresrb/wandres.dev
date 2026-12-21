// Paso 3: extraer un reductor puro. La vista sigue llamando a metodos.
fun reduce(estado: BusquedaState, intent: BusquedaIntent): BusquedaState = when (intent) {
    is BusquedaIntent.ConsultaCambiada -> estado.copy(consulta = intent.texto)
    BusquedaIntent.Buscar -> estado.copy(contenido = Contenido.Cargando)
    BusquedaIntent.Reintentar -> estado.copy(contenido = Contenido.Cargando)
}
