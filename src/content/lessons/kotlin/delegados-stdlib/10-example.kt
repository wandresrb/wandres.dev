class Configuracion(private val origen: MutableMap<String, Any?>) {
    var host: String by origen        // clave "host"
    var puerto: Int by origen         // clave "puerto"
}
