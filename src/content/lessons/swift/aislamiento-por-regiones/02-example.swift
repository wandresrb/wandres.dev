final class Informe {          // mutable, no Sendable
    var lineas: [String] = []
}

actor Archivo {
    private var guardados: [Informe] = []
    func guardar(_ informe: Informe) { guardados.append(informe) }
}

func generar(en archivo: Archivo) async {
    let informe = Informe()
    informe.lineas = ["a", "b"]
    await archivo.guardar(informe)   // antes de Swift 6: error inevitable
}
