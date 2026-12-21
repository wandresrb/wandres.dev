// Una sola situacion y ninguna transicion: la ceremonia no compra nada
var notificaciones by rememberSaveable { mutableStateOf(prefs.notificaciones) }

// Cinco situaciones y flechas de vuelta: aqui la maquina explicita se paga sola
sealed interface PagoState { /* Inactivo, Validando, Enviando, Fallo, Confirmado */ }
