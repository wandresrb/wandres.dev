@Test(arguments: Divisa.allCases, [0, 1, 99_999])
func nuncaProduceValoresInvalidos(_ divisa: Divisa, _ importe: Int) {
    #expect(Conversor.convertir(importe, a: divisa).esFinito)
}
