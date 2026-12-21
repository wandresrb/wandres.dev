// commonTest: se ejecuta una vez por objetivo
abstract class PruebasDeAlmacen {
    abstract fun crear(): AlmacenDeClaves

    @Test fun loGuardadoSeLee() = runTest {
        val a = crear()
        a.guardar("k", "v")
        assertEquals("v", a.leer("k"))
    }
}
