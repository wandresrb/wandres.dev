// commonMain: la capacidad se declara, no se importa
interface AnaliticaDeUso {
    fun evento(nombre: String, propiedades: Map<String, String> = emptyMap())
    fun identificar(usuario: String)
}
