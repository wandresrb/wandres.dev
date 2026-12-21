// Referencia: barato, es lo que pone en el fuente
val ref = propiedad.type

// Resolucion: caro, averigua a que apunta de verdad
val tipo = ref.resolve()
val esNulo = tipo.nullability == Nullability.NULLABLE
val nombre = tipo.declaration.qualifiedName?.asString()
val args = tipo.arguments.map { it.type?.resolve() }
