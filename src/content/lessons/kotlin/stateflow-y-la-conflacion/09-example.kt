// Estado: idempotente, sobrevive a la reconstrucción de la pantalla.
val perfil: StateFlow<Perfil> = _perfil.asStateFlow()

// Evento: cada aparición cuenta, ninguna se puede conflar.
val avisos: SharedFlow<Aviso> = _avisos.asSharedFlow()
