// Un ejemplo de proporcionalidad: SE-0326 elimino la necesidad
// de anotar tipos en clausuras de multiples sentencias.
let nombres = usuarios.map { usuario in
    let base = usuario.nombre.trimmingCharacters(in: .whitespaces)
    return base.isEmpty ? "anonimo" : base
}
// Antes de esa propuesta habia que escribir el tipo de retorno
// a mano en cuanto la clausura tenia mas de una sentencia.
