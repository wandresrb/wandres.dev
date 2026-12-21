// Interfaz funcional: un nombre de dominio y conversion desde lambda
fun interface Autorizador {
    fun autoriza(usuario: Usuario, recurso: Recurso): Boolean
}

fun proteger(autorizador: Autorizador) { /* ... */ }

proteger { usuario, recurso -> usuario.rol == Rol.Admin }   // conversion SAM
proteger(Autorizador { u, r -> u.puede(r) })                // forma explicita

// Interfaz normal: varias operaciones que viajan juntas y estado propio
interface OyenteDeDescarga {
    fun alProgresar(porcentaje: Int)
    fun alTerminar(destino: Ruta)
    fun alFallar(causa: Throwable) {}
}
