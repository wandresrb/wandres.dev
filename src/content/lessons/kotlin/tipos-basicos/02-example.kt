val i: Int = 1
// val l: Long = i          // error: Int no es subtipo de Long
val l: Long = i.toLong()    // conversión explícita, siempre

val b: Byte = 1             // legal: el literal se ajusta al tipo esperado
// val b2: Byte = i         // error: aquí ya es un Int en tránsito
