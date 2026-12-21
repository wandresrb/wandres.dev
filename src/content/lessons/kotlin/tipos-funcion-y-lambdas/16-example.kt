usuarios.forEachIndexed { indice, usuario -> println("$indice: $usuario") }
usuarios.forEachIndexed { _, usuario -> println(usuario) }        // descarte
puntos.forEach { (x, _) -> println(x) }                           // descarte al desestructurar
mapa.entries.associate { (clave, valor) -> valor to clave }
