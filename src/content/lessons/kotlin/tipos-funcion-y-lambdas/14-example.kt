val mapa = mapOf("a" to 1, "b" to 2)

mapa.forEach { clave, valor -> println("$clave vale $valor") }   // no compila
mapa.forEach { entrada -> println("${entrada.key} vale ${entrada.value}") }
mapa.forEach { (clave, valor) -> println("$clave vale $valor") } // desestructurado
