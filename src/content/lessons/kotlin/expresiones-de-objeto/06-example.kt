object Unico
val a = Unico; val b = Unico
println(a === b)                      // true, siempre

fun nuevo() = object : Runnable { override fun run() = Unit }
println(nuevo() === nuevo())          // false, dos instancias distintas
