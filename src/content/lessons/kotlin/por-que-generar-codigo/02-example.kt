// Escritura: el humano transcribe lo que ya sabe la clase
fun Usuario.aMapaManual(): Map<String, Any?> =
    mapOf("id" to id, "nombre" to nombre, "activo" to activo)

// Ejecucion: el programa se lo pregunta a si mismo cada vez
fun Usuario.aMapaReflexivo(): Map<String, Any?> =
    Usuario::class.memberProperties.associate { it.name to it.get(this) }

// Compilacion: alguien escribe la primera version por ti, una vez
@AMapa
data class Usuario(val id: Long, val nombre: String, val activo: Boolean)
