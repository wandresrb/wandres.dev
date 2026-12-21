for ((clave, valor) in mapa) { /* usa Map.Entry.component1 y component2 */ }

lista.forEachIndexed { i, x -> /* dos parametros, no desestructurado */ }
mapa.mapValues { (_, valor) -> valor.trim() }  // un par desestructurado
