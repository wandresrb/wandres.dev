// El patron que Kotlin hace innecesario.
fun conectar(host: String) = conectar(host, 443, 5000, true)
fun conectar(host: String, puerto: Int) = conectar(host, puerto, 5000, true)
fun conectar(host: String, puerto: Int, timeout: Int) = conectar(host, puerto, timeout, true)
fun conectar(host: String, puerto: Int, timeout: Int, tls: Boolean) { /* ... */ }
