private val servidor = MockWebServer().apply { start() }
private val api: NotasApi = Retrofit.Builder()
    .baseUrl(servidor.url("/"))
    .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
    .build()
    .create(NotasApi::class.java)

@After fun parar() = servidor.shutdown()

@Test fun enviaElCursorYMapeaLaPagina() = runTest {
    servidor.enqueue(MockResponse().setResponseCode(200).setBody(leerRecurso("notas_pagina1.json")))

    val pagina = api.notas(cursor = "abc")

    val peticion = servidor.takeRequest()
    assertThat(peticion.path).isEqualTo("/notas?cursor=abc")
    assertThat(peticion.getHeader("Accept")).contains("application/json")
    assertThat(pagina.items).hasSize(20)
}
