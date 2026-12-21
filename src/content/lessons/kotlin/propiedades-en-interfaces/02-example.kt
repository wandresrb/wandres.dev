interface Sesion {
    val id: String            // exige un getter
    var expiraEn: Long        // exige getter y setter

    val activa: Boolean       // implementada: se deriva de las anteriores
        get() = expiraEn > System.currentTimeMillis()
}
