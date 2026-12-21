external interface Opciones {
    var reintentos: Int
    var tiempoLimite: Int
}

external class Cliente(opciones: Opciones) {
    fun enviar(ruta: String, cuerpo: String): Promise<String>
}

external val version: String
