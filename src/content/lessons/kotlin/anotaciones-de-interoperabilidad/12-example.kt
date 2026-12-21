// Modulo de fachada, escrito para ser leido desde Java
@file:JvmName("ClienteJava")

package app.http.java

object ClienteFactory {
    @JvmStatic
    @JvmOverloads
    fun crear(host: String, timeoutMs: Long = 5_000): Cliente = Cliente(host, timeoutMs)
}
