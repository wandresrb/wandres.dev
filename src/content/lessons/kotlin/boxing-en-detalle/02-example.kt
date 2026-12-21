val a: Int = 42                 // primitivo
val b: Int? = 42                // objeto
val c: Any = 42                 // objeto
val d: List<Int> = listOf(42)   // objeto dentro de la lista
val e: IntArray = intArrayOf(42) // primitivo dentro del array

fun aplicar(f: (Int) -> Int) = f(1)   // empaqueta el argumento y el resultado
