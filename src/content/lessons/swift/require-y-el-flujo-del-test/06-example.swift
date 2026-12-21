@Test func laRespuestaTraeUnaCabeceraDeCache() throws {
    let respuesta = try #require(cliente.ultimaRespuesta)
    let cabecera  = try #require(respuesta.cabeceras["Cache-Control"])
    #expect(cabecera.contains("max-age"))
}
