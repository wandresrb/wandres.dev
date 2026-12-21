class Perfil {
    // un campo oculto por propiedad delegada y por instancia
    private val nombre$delegate: Trazador = Trazador("anonimo")

    var nombre: String
        get() = nombre$delegate.getValue(this, $$delegatedProperties[0])
        set(v) = nombre$delegate.setValue(this, $$delegatedProperties[0], v)

    // sintetico, estatico, compartido por todas las instancias
    // $$delegatedProperties: Array<KProperty<*>>
}
