data class Usuario(val id: String, val nombre: String) {
    var visitas: Int = 0   // NO participa en equals, hashCode, copy ni toString
}
