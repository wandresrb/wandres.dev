fun conectar(
    host: String,
    puerto: Int = 443,
    timeout: Int = 5_000,
    tls: Boolean = true,
) { /* ... */ }

conectar("api.ejemplo.com")
conectar("api.ejemplo.com", 8080)
conectar("api.ejemplo.com", tls = false)          // saltamos dos parametros
