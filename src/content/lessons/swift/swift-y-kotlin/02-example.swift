let nombre: String? = usuario?.perfil?.nombre
let saludo = nombre.map { "Hola, \($0)" } ?? "Hola"

if let n = nombre, n.count > 2 { registrar(n) }
guard let n = nombre else { return }
