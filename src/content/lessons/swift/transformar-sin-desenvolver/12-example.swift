let dominio = usuario?.correo?.dominio        // String?
let mismo   = usuario.flatMap { $0.correo }.flatMap { $0.dominio }
