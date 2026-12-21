fun servidor(
    puerto: Int = 8080,
    tls: Boolean = false,
    rutas: RutaBuilder.() -> Unit,
): Servidor = Servidor(puerto, tls, RutaBuilder().apply(rutas).construir())
