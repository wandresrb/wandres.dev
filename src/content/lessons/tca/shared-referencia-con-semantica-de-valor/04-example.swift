var a = Perfil.State(usuario: $usuario)
var b = a                       // copia de la estructura

b.editando = true               // solo afecta a b
b.$usuario.withLock { $0.nombre = "Ada" }
a.usuario.nombre                // "Ada": la caja es la misma
