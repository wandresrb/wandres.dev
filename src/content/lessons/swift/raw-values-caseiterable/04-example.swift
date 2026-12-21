enum Estado: String {
    case pendiente          // "pendiente"
    case enCurso            // "enCurso"     ojo al camelCase
    case completado         // "completado"
}

enum Codigo: Int {
    case ok = 200
    case creado             // 201, continua desde el anterior
    case noEncontrado = 404
}
