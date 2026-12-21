val porNombre = f.parameters.associateBy { it.name }
val instancia = f.parameters.first()   // el receptor es el parametro cero

val r2 = f.callBy(
    mapOf(
        instancia to Servicio(),
        porNombre["nombre"]!! to "ana",
        // entusiasmo se omite y toma su valor por defecto
    )
)
