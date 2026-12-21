class PantallaPagoViewModel(
    private val config: ConfiguracionRemota,
    private val flujoNuevo: FlujoPagoNuevo,
    private val flujoAnterior: FlujoPagoAnterior,
) : ViewModel() {

    // Valor por defecto conservador: si la consulta falla, ruta conocida
    private val usarFlujoNuevo = config.booleano(
        clave = "pago_flujo_v2",
        porDefecto = false,
    )

    fun iniciarPago(cesta: Cesta) = viewModelScope.launch {
        if (usarFlujoNuevo) flujoNuevo.procesar(cesta) else flujoAnterior.procesar(cesta)
    }
}
