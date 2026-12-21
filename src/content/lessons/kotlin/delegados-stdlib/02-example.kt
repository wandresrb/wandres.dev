abstract class ObservableProperty<V>(initialValue: V) : ReadWriteProperty<Any?, V> {
    private var value = initialValue

    protected open fun beforeChange(prop: KProperty<*>, viejo: V, nuevo: V): Boolean = true
    protected open fun afterChange(prop: KProperty<*>, viejo: V, nuevo: V) {}

    override fun getValue(thisRef: Any?, prop: KProperty<*>): V = value

    override fun setValue(thisRef: Any?, prop: KProperty<*>, value: V) {
        val viejo = this.value
        if (!beforeChange(prop, viejo, value)) return   // veto silencioso
        this.value = value
        afterChange(prop, viejo, value)                 // notificacion posterior
    }
}
