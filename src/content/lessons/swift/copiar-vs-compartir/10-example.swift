final class Sensor { var lectura = 0 }

final class Panel {
    private var vigilados: [Sensor] = []
    func registrar(_ s: Sensor) { vigilados.append(s) }   // se queda con el alias
}

let s = Sensor()
Panel().registrar(s)     // desde aquí hay dos dueños de la misma instancia
