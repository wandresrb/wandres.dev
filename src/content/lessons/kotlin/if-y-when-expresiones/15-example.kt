val puerto: Int = when (perfil) {
    "dev" -> 8080
    "prod" -> 443
    else -> error("perfil desconocido")   // Nothing: no altera el tipo
}
