// v1 publicada
data class Config(val host: String, val puerto: Int)

// v2: parece aditivo y con valor por defecto, pero copy cambia de firma
data class Config(val host: String, val puerto: Int, val tls: Boolean = true)
