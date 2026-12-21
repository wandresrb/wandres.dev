// Sintoma cuatro: preguntar por el dispositivo en lugar de por la ventana
val esTablet = resources.configuration.smallestScreenWidthDp >= 600   // frágil
if (esTablet) mostrarPanelLateral() else mostrarNavegacionInferior()
