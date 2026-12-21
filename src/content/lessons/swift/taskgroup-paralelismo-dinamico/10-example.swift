func procesar(_ items: [Item], maximo: Int = 6) async -> [Salida] {
    await withTaskGroup(of: Salida.self) { grupo in
        var indice = 0
        var salidas: [Salida] = []

        while indice < min(maximo, items.count) {        // llenar la ventana
            let item = items[indice]
            grupo.addTask { await trabajar(item) }
            indice += 1
        }

        for await s in grupo {                            // uno sale, uno entra
            salidas.append(s)
            if indice < items.count {
                let item = items[indice]
                grupo.addTask { await trabajar(item) }
                indice += 1
            }
        }
        return salidas
    }
}
