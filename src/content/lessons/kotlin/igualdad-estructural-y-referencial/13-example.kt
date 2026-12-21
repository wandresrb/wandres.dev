data class Version(val mayor: Int, val menor: Int, val etiqueta: String) : Comparable<Version> {
    override fun compareTo(other: Version): Int =
        compareValuesBy(this, other, Version::mayor, Version::menor)
}

val a = Version(1, 0, "beta")
val b = Version(1, 0, "rc")
println(a == b)                 // false: equals mira tambien la etiqueta
println(sortedSetOf(a, b).size) // 1: el orden dice que son la misma
