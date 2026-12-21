// La forma del error, independiente del framework
// El campo describe una ORDEN, no un HECHO, y por eso reaparece
data class Pantalla(val debeNavegarAHome: Boolean)

// La forma correcta: el hecho se queda, la orden se va por otro sitio
data class Pantalla2(val sesionIniciada: Boolean)
