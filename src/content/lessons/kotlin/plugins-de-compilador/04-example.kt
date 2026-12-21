// Lo que KSP puede hacer: anadir algo al lado
fun Usuario.aMapa(): Map<String, Any?> = mapOf("id" to id)

// Lo que solo un plugin puede hacer: que esto compile
// sin que la clase declare nada, porque el miembro es sintetico
val serializador = Usuario.serializer()
