import SwiftData

enum EsquemaV1: VersionedSchema {
    static var versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Nota.self] }

    @Model final class Nota {
        var titulo: String = ""
        var cuerpo: String = ""
    }
}

enum EsquemaV2: VersionedSchema {
    static var versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Nota.self] }

    @Model final class Nota {
        var titulo: String = ""
        var cuerpo: String = ""
        var etiquetas: [String] = []
        var creada: Date = Date.now
    }
}

enum PlanDeMigracion: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] {
        [EsquemaV1.self, EsquemaV2.self]
    }

    static var stages: [MigrationStage] {
        [deV1aV2]
    }

    static let deV1aV2 = MigrationStage.custom(
        fromVersion: EsquemaV1.self,
        toVersion: EsquemaV2.self,
        willMigrate: nil,
        didMigrate: { contexto in
            let notas = try contexto.fetch(FetchDescriptor<EsquemaV2.Nota>())
            for nota in notas where nota.etiquetas.isEmpty {
                nota.etiquetas = ["sin clasificar"]
            }
            try contexto.save()
        }
    )
}

let contenedor = try ModelContainer(
    for: EsquemaV2.Nota.self,
    migrationPlan: PlanDeMigracion.self
)
