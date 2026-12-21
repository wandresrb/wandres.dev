import SwiftData
import CoreData

// Lado SwiftData
@Model final class Nota {
    var titulo: String = ""
    var cuerpo: String = ""
    var creada: Date = Date.now
}

// Lado Core Data sobre el mismo fichero
let url = URL.applicationSupportDirectory.appending(path: "datos.store")

let contenedor = NSPersistentContainer(name: "Modelo")
contenedor.persistentStoreDescriptions = [NSPersistentStoreDescription(url: url)]
contenedor.loadPersistentStores { _, error in
    if let error { fatalError("almacen no cargado: \(error)") }
}

let configuracion = ModelConfiguration(url: url)
let contenedorSwiftData = try ModelContainer(for: Nota.self, configurations: configuracion)
