// Fichero: dominio/Evento.kt
package dominio

sealed interface Evento

// Fichero: dominio/EventosDeSesion.kt  (mismo paquete, mismo modulo)
package dominio

data class SesionIniciada(val usuario: String) : Evento
data object SesionCerrada : Evento
