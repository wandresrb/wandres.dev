@Test func elPresentadorNoQuedaRetenido() async {
    weak var referencia: Presentador?

    do {
        let sut = Presentador(servicio: ServicioFalso())
        referencia = sut
        await sut.cargar()
    }

    #expect(referencia == nil)
}
