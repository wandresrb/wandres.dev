@RunWith(AndroidJUnit4::class)
class FormateadorDeFechaTest {

    @Test
    fun usaElIdiomaDeLaConfiguracion() {
        val contexto = ApplicationProvider.getApplicationContext<Context>()
        val texto = FormateadorDeFecha(contexto).relativo(hace = 2.hours)
        assertThat(texto).isEqualTo(contexto.getString(R.string.hace_dos_horas))
    }
}
