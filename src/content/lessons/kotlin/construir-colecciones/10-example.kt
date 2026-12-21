// Cero reasignaciones: se sabe el tamano final antes de empezar
val destino = ArrayList<Registro>(entradas.size)
entradas.forEach { destino += transformar(it) }

// Lo mismo, idiomatico y sellado al salir
val resultado = buildList(entradas.size) {
    entradas.forEach { add(transformar(it)) }
}
