@Test fun seInsertaUnSeparadorAlCambiarDeMes() = runTest {
    val entrada = PagingData.from(listOf(deMarzo("a"), deMarzo("b"), deAbril("c")))

    val salida = conSeparadores(entrada).asSnapshot()

    assertEquals(
        listOf("SEP marzo", "a", "b", "SEP abril", "c"),
        salida.map { it.etiquetaDePrueba() },
    )
}
