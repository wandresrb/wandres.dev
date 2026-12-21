class Usuario(
    @field:Serializado("user_name")     // al campo
    @get:JvmName("nombreVisible")       // al metodo de lectura
    @param:NoNulo                       // al parametro del constructor
    val nombre: String,
) {
    @setparam:NoVacio                   // al parametro del metodo de escritura
    var apodo: String = ""
        @get:Interno get() = field       // al metodo de lectura del apodo
}
