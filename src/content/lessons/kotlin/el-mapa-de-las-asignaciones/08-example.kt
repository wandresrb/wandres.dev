lista.map { it.x }        // una lista
lista.sortedBy { it.x }   // un array auxiliar mas una lista
lista.groupBy { it.x }    // un mapa, un array interno y una lista por clave
lista.flatMap { it.hijos } // una lista por elemento externo mas la lista final
lista.associateWith { f(it) }  // un mapa mas un objeto por valor si f devuelve primitivo
