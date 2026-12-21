protocol Sensor: AnyObject {
    func leer() -> Int32
}

final class Termopar: Sensor { func leer() -> Int32 { 0 } }

let s: any Sensor = Termopar()   // aceptado: existencial ligado a clase
