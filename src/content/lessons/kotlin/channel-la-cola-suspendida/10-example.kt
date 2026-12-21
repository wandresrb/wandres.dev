val conexiones = Channel<Conexion>(
    capacity = 32,
    onUndeliveredElement = { it.cerrar() },   // se ejecuta si nunca se entrega
)
