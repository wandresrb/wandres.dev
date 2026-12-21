// a++  equivale a
val previo = a
a = previo.inc()
// el valor de la expresion es previo

@JvmInline
value class Version(val numero: Int) {
    operator fun inc(): Version = Version(numero + 1)   // devuelve, no muta
}
