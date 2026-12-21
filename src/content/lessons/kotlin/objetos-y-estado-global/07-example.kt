class RelojFijo(private val t: Instant) : Reloj {
    override fun ahora(): Instant = t
}

@Test
fun caduca_en_el_instante_exacto() {
    val limite = Instant.parse("2026-01-01T00:00:00Z")
    val s = Suscripcion(RelojFijo(limite))
    assertFalse(s.caducada(limite))       // determinista, sin esperas ni relojes reales
}
