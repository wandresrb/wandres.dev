data class Documento(val id: Long, val version: Int) {
    // equals mira solo el id; hashCode generado mira id y version
    override fun equals(other: Any?): Boolean =
        other is Documento && other.id == id
}

val x = Documento(1, 1)
val y = Documento(1, 2)
println(x == y)                        // true
println(hashSetOf(x).contains(y))      // false: contrato roto
