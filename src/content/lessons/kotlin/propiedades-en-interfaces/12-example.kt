interface ConNombreCorto { val nombre: String get() = "corto" }
interface ConNombreLargo { val nombre: String get() = "largo y descriptivo" }

class Elemento : ConNombreCorto, ConNombreLargo {
    override val nombre: String
        get() = super<ConNombreLargo>.nombre
}
