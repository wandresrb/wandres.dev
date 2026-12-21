enum Prioridad: Int {
    case baja = 0, media = 1, alta = 2
}

let n = Prioridad.alta.rawValue        // 2        siempre funciona
let p = Prioridad(rawValue: 7)         // nil      puede fallar
