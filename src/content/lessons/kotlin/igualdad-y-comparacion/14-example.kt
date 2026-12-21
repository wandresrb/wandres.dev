val porApellido = compareBy<Persona>({ it.apellido }, { it.nombre })
val porEdadDesc = compareByDescending<Persona> { it.edad }

personas.sortedWith(porApellido.thenComparing(porEdadDesc))
