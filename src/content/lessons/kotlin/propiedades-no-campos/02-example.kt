class Persona(nombre: String) {

    var nombre: String = nombre           // hay campo: el accesor por defecto lo usa
        get() = field.trim()
        set(valor) {
            require(valor.isNotBlank()) { "nombre vacio" }
            field = valor.trim()
        }
}
