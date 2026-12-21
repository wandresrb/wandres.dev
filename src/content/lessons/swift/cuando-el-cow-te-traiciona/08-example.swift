var datos = Array(0..<100_000)
let instantanea = datos                 // captura explicita por valor
let tarea = { instantanea.count }       // el buffer queda retenido por el closure
datos.append(1)                         // duplica: hay dos duenos
