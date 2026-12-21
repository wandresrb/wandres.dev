class Config private constructor(val ruta: String, val modo: Int) {

    @Throws(java.io.IOException::class)          // Java recupera la firma que espera
    fun guardar() { /* ... */ }

    companion object {
        @JvmStatic                               // Config.crear() desde Java
        @JvmOverloads                            // genera las sobrecargas sin defaults
        fun crear(ruta: String, modo: Int = 0) = Config(ruta, modo)
    }
}
