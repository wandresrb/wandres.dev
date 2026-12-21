// antes: solo existe en la maquina virtual de Java
val ahora = java.time.Instant.now()
val id = java.util.UUID.randomUUID().toString()
val texto = String.format("%.2f", cantidad)

// despues: disponible en todos los destinos
val ahora = Clock.System.now()                 // kotlinx-datetime
val id = Uuid.random().toString()              // stdlib reciente
val texto = cantidad.toStringConDosDecimales() // funcion propia en commonMain
