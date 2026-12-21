// Sin estado: memoria constante aunque la fuente sea enorme
registros.asSequence().map(::parsear).filter { it.grave }.take(10)

// Con estado: sorted materializa la fuente entera antes de emitir el primero
registros.asSequence().map(::parsear).sortedBy { it.fecha }.take(10)
