class Sesion(
    val id: String,              // getId
    var activa: Boolean,         // isActiva y setActiva
    @JvmField val token: String, // campo publico token, sin accesores
) {
    val derivada: Int get() = id.length   // getDerivada, sin campo
    lateinit var cliente: Cliente         // campo mas accesores
}

const val LIMITE = 100    // campo estatico final, resuelto en compilacion
