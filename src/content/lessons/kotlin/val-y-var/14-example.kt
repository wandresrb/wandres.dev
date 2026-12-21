// El tipo publicado es MutableList y ya no puedes retirarlo
val historial = mutableListOf<String>()

// Publicas List: conservas libertad de implementación y de sincronización
val historialSeguro: List<String> = mutableListOf()
