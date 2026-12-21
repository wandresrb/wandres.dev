class Sesion { var token: String? = null }

fun usar(s: Sesion) {
    if (s.token != null) enviar(s.token)      // no compila: sin smart cast
    s.token?.let { enviar(it) }               // correcto
}
