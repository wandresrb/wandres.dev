// Mal: cada llamada crea un compartido nuevo y una corrutina más.
fun cotizaciones(): SharedFlow<Cotizacion> =
    fuenteCara.shareIn(ambito, SharingStarted.Lazily, 1)

// Bien: una sola instancia, creada una vez, con vida ligada al ámbito.
val cotizaciones: SharedFlow<Cotizacion> =
    fuenteCara.shareIn(ambito, SharingStarted.WhileSubscribed(5_000), 1)
