@AbiertoParaPruebas
class CalculadoraDeEnvio(private val tarifas: TablaDeTarifas) {
    fun coste(peso: Int): Int = tarifas.para(peso) + 250
}
