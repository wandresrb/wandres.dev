@Before
fun fijarElEntorno() {
    reloj.fijar(instanteFijo = "2026-01-01T09:00:00Z")
    generadorDeIdentificadores.fijarSemilla(semilla = 42)
    cargadorDeImagenes.servirSoloRecursosLocales()
    animaciones.desactivar()
    densidadYEscalaTipografica.fijar(densidad = 2.0f, escala = 1.0f)
}
