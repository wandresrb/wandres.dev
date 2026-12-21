import kotlin.properties.Delegates

class Usuario {
    var nombre: String by Delegates.observable("anonimo") { prop, viejo, nuevo ->
        println("${prop.name} paso de $viejo a $nuevo")
    }

    var edad: Int by Delegates.vetoable(0) { _, _, nuevo -> nuevo in 0..130 }
}
