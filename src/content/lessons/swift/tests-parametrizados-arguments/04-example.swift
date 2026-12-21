@Test(arguments: ["28001", "08015", "41010", "00000"])
func validaCodigosPostales(_ codigo: String) {
    #expect(ValidadorPostal.esValido(codigo))
}
