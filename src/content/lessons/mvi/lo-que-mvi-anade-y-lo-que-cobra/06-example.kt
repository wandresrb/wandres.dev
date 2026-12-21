// La comprobacion afirma sobre el estado entero, no sobre propiedades sueltas.
@Test fun buscar_pasa_a_cargando_sin_tocar_la_consulta() {
    val inicial = BusquedaState(consulta = "kotlin", contenido = Contenido.Vacio)
    val siguiente = reduce(inicial, BusquedaIntent.Buscar)
    assertEquals(inicial.copy(contenido = Contenido.Cargando), siguiente)
}
