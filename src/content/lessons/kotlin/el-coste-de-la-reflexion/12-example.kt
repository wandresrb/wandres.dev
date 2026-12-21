// Disponible en todos los objetivos: identidad, nombre y pertenencia
fun describir(v: Any): String = v::class.simpleName ?: "anonimo"

// No disponible fuera de la maquina virtual de Java: enumerar el modelo
// fun campos(v: Any) = v::class.memberProperties
