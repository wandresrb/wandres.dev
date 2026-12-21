@Test(arguments: [1, 2, 3, 100])
func todoNumeroPositivoEsMayorQueCero(_ n: Int) {
    #expect(n > 0)
}

struct PruebasCarrito {
    @Test func empiezaVacio() {
        #expect(CarritoModel().items.isEmpty)
    }
}
