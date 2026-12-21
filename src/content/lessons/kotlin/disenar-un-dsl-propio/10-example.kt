@RutaDsl
class ServidorBuilder {
    var puerto: Int = 8080                    // opcional, con defecto
    private lateinit var nombre: String       // obligatorio, sin defecto

    fun nombre(valor: String) {
        require(valor.isNotBlank()) { "el nombre del servidor no puede estar vacio" }
        nombre = valor
    }
}
