@Test fun laPrimeraCargaDevuelveLaPaginaInicialConClaves() = runTest {
    val api = ApiFalsa(paginas = mapOf(1 to listaDe(20), 2 to listaDe(20)))
    val fuente = ArticulosPagingSource(api)

    val resultado = fuente.load(
        LoadParams.Refresh(key = null, loadSize = 20, placeholdersEnabled = false),
    )

    val esperado = LoadResult.Page(
        data = listaDe(20), prevKey = null, nextKey = 2,
    )
    assertEquals(esperado, resultado)
}

@Test fun unFalloDeRedSeDevuelveComoErrorYNoSePropaga() = runTest {
    val fuente = ArticulosPagingSource(ApiQueFalla(IOException()))

    val resultado = fuente.load(
        LoadParams.Append(key = 2, loadSize = 20, placeholdersEnabled = false),
    )

    assertTrue(resultado is LoadResult.Error)
}
