val medirNormal: (StringBuilder) -> Int = { sb -> sb.length }
val medirReceptor: StringBuilder.() -> Int = { length }

val sb = StringBuilder("hola")

medirNormal(sb)     // el valor viaja como argumento
sb.medirReceptor()  // el valor viaja como receptor
medirReceptor(sb)   // tambien valido: la forma de llamada no es exclusiva
