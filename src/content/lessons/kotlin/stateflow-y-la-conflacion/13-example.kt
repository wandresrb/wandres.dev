// Comparar esto en cada publicación es caro y ocurre siempre.
data class Estado(val filas: List<Fila>, val seleccion: Int)

// Separar lo que cambia rápido de lo que cambia despacio abarata la conflación.
data class Estado(val filas: ListaEstable, val seleccion: Int)
