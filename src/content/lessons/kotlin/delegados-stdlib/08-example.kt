class Validada<V>(
    inicial: V,
    private val regla: (V) -> Boolean,
    private val alCambiar: (V) -> Unit,
) : ObservableProperty<V>(inicial) {

    override fun beforeChange(prop: KProperty<*>, viejo: V, nuevo: V): Boolean {
        require(regla(nuevo)) { "valor invalido para ${prop.name}: $nuevo" }
        return viejo != nuevo          // ignora asignaciones que no cambian nada
    }

    override fun afterChange(prop: KProperty<*>, viejo: V, nuevo: V) = alCambiar(nuevo)
}
