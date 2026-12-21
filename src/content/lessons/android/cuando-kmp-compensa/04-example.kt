// el primer parametro parece razonable; el quinto ya no lo es
class RepositorioSuscripcion(
    private val cacheEnMemoria: Boolean = true,       // iOS lo desactivo por un fallo
    private val validarEnLocal: Boolean = true,       // Android lo desactivo por rendimiento
    private val reintentosMaximos: Int = 3,           // distinto en cada plataforma
    private val usarEndpointNuevo: Boolean = false,   // iOS migro antes
)
