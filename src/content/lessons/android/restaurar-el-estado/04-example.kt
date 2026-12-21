class ControlDeZoom(propietario: SavedStateRegistryOwner) {

    private var factor = 1f

    init {
        val registro = propietario.savedStateRegistry
        registro.registerSavedStateProvider(CLAVE) {
            bundleOf("factor" to factor)             // que aporto al paquete
        }
        factor = registro.consumeRestoredStateForKey(CLAVE)?.getFloat("factor") ?: 1f
    }

    private companion object { const val CLAVE = "zoom" }
}
