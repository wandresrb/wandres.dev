protocol Formato {
    func cabecera() -> String        // requisito: entra en la tabla
}

extension Formato {
    func cabecera() -> String { "por defecto" }
    func pie() -> String { "pie por defecto" }   // solo extension
}

struct Informe: Formato {
    func cabecera() -> String { "cabecera de Informe" }
    func pie() -> String { "pie de Informe" }
}

let concreto = Informe()
let abstracto: Formato = Informe()

concreto.cabecera()   // cabecera de Informe
concreto.pie()        // pie de Informe
abstracto.cabecera()  // cabecera de Informe   <- tabla de testigos
abstracto.pie()       // pie por defecto       <- despacho estatico
