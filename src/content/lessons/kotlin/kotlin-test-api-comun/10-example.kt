// commonTest: correcto en los cuatro objetivos
class TarifaTest {
    private lateinit var tarifa: Tarifa

    @BeforeTest
    fun preparar() {
        tarifa = Tarifa(base = 100, recargo = 20)   // estado nuevo por test
    }

    @Test
    fun aplicaElRecargo() = assertEquals(120, tarifa.para(Cliente.Estandar))

    @Test
    @Ignore   // se salta en los cuatro runners, con motivo documentado aparte
    fun tarifaNocturnaPendienteDeEspecificacion() = fail("sin especificar")
}
