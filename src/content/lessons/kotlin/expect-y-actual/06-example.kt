// commonMain
expect class Instante : Comparable<Instante> {
    val epochMillis: Long
}

// jvmMain
actual typealias Instante = mi.paquete.InstanteJvm
