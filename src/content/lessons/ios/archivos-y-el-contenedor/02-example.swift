let fm = FileManager.default

let soporte = try fm.url(for: .applicationSupportDirectory,
                         in: .userDomainMask,
                         appropriateFor: nil,
                         create: true)

let destino = soporte.appending(path: "notas.json")
