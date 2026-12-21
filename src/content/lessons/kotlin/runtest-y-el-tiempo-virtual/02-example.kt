import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.delay
import kotlin.test.Test
import kotlin.test.assertEquals

class ReintentoTest {
    @Test
    fun agotaLosReintentosConEsperaExponencial() = runTest {
        val servicio = ServicioInestable(fallosAntesDeExito = 3)

        val resultado = conReintentos(intentos = 4, baseMs = 1_000) { servicio.pedir() }

        assertEquals("ok", resultado)
        assertEquals(7_000, currentTime)   // 1s + 2s + 4s, sin esperar nada
    }
}
