@Test(arguments: entradas)
func procesa(_ e: Entrada) {
    if e.esEspecial {                    // señal de fusión indebida
        #expect(Motor.procesar(e) == nil)
    } else {
        #expect(Motor.procesar(e) != nil)
    }
}
