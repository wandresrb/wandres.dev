val datos = IntArray(1000) { it }

val a = datos.map { it * 2 }        // devuelve List<Int>: mil objetos
val b = IntArray(datos.size) { datos[it] * 2 }  // sigue siendo primitivo
val s1 = datos.sum()                // acumula en un primitivo
val s2 = datos.toList().sum()       // empaqueta mil veces antes de sumar
