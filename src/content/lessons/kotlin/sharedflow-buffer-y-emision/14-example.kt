// Difusión: varios observadores del mismo hecho, todos lo ven.
val sesionExpirada: SharedFlow<Unit> = _sesionExpirada.asSharedFlow()

// Reparto: exactamente un consumidor debe atender cada trabajo.
private val trabajos = Channel<Trabajo>(capacity = 64)
