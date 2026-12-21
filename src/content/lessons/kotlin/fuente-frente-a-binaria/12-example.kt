// Compatible en binario y rompedor en fuente para quien use argumentos nombrados
public fun conectar(servidor: String, opciones: Opciones): Conexion = TODO()
public fun conectar(host: String, opciones: Opciones): Conexion = TODO()

// Compatible en binario y rompedor en fuente para todo when exhaustivo del consumidor
public sealed interface Resultado {
    public data class Exito(val valor: String) : Resultado
    public data class Fallo(val causa: String) : Resultado
    public data object Cancelado : Resultado   // el subtipo nuevo
}
