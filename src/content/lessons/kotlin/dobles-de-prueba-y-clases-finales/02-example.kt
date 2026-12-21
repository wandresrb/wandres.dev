// Producción: final por defecto, tal y como debe ser
class CalculadoraDeEnvio(private val tarifas: TablaDeTarifas) {
    fun coste(peso: Int): Int = tarifas.para(peso) + 250
}

// El doble por subclase no puede existir sobre esta clase
