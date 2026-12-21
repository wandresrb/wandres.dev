// Transformar dentro de una cadena
val iniciales = nombreCompleto
    .split(" ")
    .let { partes -> partes.joinToString("") { it.first().uppercase() } }

// Acotar: el intermedio no sobrevive al bloque
val resumen = cargarInforme(id).let { informe ->
    "${informe.titulo} con ${informe.filas.size} filas"
}
