fun <T> deserializar(json: String, tipo: Class<T>): T { /* ... */ }

// Cada llamada arrastra el token, redundante con el tipo declarado
val usuario: Usuario = deserializar(texto, Usuario::class.java)
