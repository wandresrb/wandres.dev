// Mal: el evento fosilizado dentro del estado resucita en cada resuscripcion
_state.update { it.copy(error = "sin conexion") }
// ...y la vista, ademas, tiene que escribir para limpiarlo
fun errorMostrado() = _state.update { it.copy(error = null) }

// Bien: el estado describe, el canal notifica, y nadie escribe hacia atras
_state.update { it.copy(cargando = false) }
_eventos.send(UiEvent.Aviso("sin conexion"))
