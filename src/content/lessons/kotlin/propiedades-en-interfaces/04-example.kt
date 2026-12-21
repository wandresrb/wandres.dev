// 1. Campo generado por el constructor primario
class SesionMemoria(override val id: String) : Sesion {
    override var expiraEn: Long = 0L                    // 2. campo en el cuerpo
}

// 3. Cálculo puro: ningún campo
class SesionDerivada(private val token: Token) : Sesion {
    override val id: String get() = token.subject
    override var expiraEn: Long
        get() = token.exp
        set(valor) { token.exp = valor }                // 4. delegación manual a otro objeto
}
