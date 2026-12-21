var ultimos: [Registro] = []
ultimos = Array(todos.suffix(3))          // copia real: libera el resto del bufer
let nombre = String(documento.prefix(20)) // copia real: libera el documento entero
