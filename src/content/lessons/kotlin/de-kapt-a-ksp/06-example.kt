// Lo que ve un procesador KSP de esta declaracion
@Serializable
data class Usuario(
    val id: Long,
    val nombre: String,
    val apodo: String? = null,
)
// KSClassDeclaration con: modificadores data, tipo de clase, anotaciones,
// tres KSPropertyDeclaration con nombre, KSType, nulabilidad y valor por defecto.
// El cuerpo de cualquier funcion queda fuera del modelo por diseno.
