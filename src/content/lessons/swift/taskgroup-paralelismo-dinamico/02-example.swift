func miniaturas(de urls: [URL]) async -> [Miniatura] {
    await withTaskGroup(of: Miniatura?.self) { grupo in
        for url in urls {
            grupo.addTask { await generarMiniatura(url) }   // hija por elemento
        }

        var salida: [Miniatura] = []
        for await resultado in grupo {                      // llegan segun terminan
            if let m = resultado { salida.append(m) }
        }
        return salida
    }
}
