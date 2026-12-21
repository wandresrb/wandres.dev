// 1.0
public data class Usuario(val id: String, val nombre: String)

// 1.1: el constructor cambia, copy cambia y aparece un tercer componente
public data class Usuario(val id: String, val nombre: String, val activo: Boolean = true)
