class Documento {
    var etiquetas: Set<String>
        field = mutableSetOf<String>()
        set(nuevas) {
            field.clear()
            field.addAll(nuevas)     // dentro del setter, field es el MutableSet
        }

    fun etiquetar(t: String) {
        etiquetas.add(t)             // dentro de la clase, la vista es mutable
    }
}
