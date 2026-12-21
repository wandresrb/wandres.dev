val a = Result.failure<Int>(IllegalStateException("roto"))
val b = Result.failure<Int>(IllegalStateException("roto"))
println(a == b)                      // false: identidad de la excepcion

val c = runCatching { 7 }
println(c.getOrNull())               // 7, sin ningun objeto creado
