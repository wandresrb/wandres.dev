class Api {
    var tiempoDeEspera: Int = 30

    @Deprecated("Usa tiempoDeEspera", ReplaceWith("tiempoDeEspera"))
    var timeout: Int by ::tiempoDeEspera          // alias de la misma clase
}

class Vista(private val modelo: Modelo) {
    val titulo: String by modelo::nombre          // alias de otro objeto
}

var contadorGlobal: Int = 0
val copia: Int by ::contadorGlobal                // alias de nivel superior
