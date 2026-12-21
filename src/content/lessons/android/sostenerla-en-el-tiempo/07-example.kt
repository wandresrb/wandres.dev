// La prueba que importa: desde cada version publicada hasta la actual, con datos dentro.
@Test
fun migracionDesdeCualquierVersionPublicada() {
    for (origen in 3..8) {
        helper.createDatabase(NOMBRE, origen).apply { poblarConDatosReales(this); close() }
        helper.runMigrationsAndValidate(NOMBRE, 9, true, *TODAS_LAS_MIGRACIONES)
    }
}
