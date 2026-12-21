val config: Configuracion = try {
    parsear(fuente)
} catch (e: FormatoInvalido) {
    Configuracion.PorDefecto
} catch (e: IOException) {
    throw ArranqueFallido("no se pudo leer la configuracion", e)   // Nothing
}
