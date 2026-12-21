// Un test de MVI no necesita Android: construye valores y afirma sobre el resultado.
@Test
fun guardar_pasa_al_modo_cargando() {
    val siguiente = reduce(PerfilState(nombre = "Ada"), PerfilIntent.Guardar)
    assertEquals(Contenido.Cargando, siguiente.contenido)
    assertEquals("Ada", siguiente.nombre) // el resto del estado se conserva intacto
}

@Test
fun nombre_cambiado_solo_toca_el_nombre() {
    val siguiente = reduce(PerfilState(), PerfilIntent.NombreCambiado("Grace"))
    assertEquals("Grace", siguiente.nombre)
}
