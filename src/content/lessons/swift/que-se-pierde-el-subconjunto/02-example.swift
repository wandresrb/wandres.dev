protocol Sensor {
    func leer() -> Int32
}

let s: any Sensor = Termopar()   // rechazado: existencial de tipo arbitrario
