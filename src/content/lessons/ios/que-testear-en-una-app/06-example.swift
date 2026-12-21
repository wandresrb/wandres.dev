@Test @MainActor func laBusquedaPasaPorCargandoAntesDeMostrarResultados() async {
    let sut = BuscadorModel(repositorio: RepositorioFalso(resultados: [.ejemplo]))

    let recorrido = await sut.estadosDurante { await sut.buscar("swift") }

    #expect(recorrido == [.inactivo, .cargando, .resultados(1)])
}
