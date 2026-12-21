enum EsquemaV1: VersionedSchema {
    static var versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Tarea.self] }
}

enum PlanMigracion: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] { [EsquemaV1.self, EsquemaV2.self] }
    static var stages: [MigrationStage] {
        [.custom(fromVersion: EsquemaV1.self, toVersion: EsquemaV2.self,
                 willMigrate: nil, didMigrate: { context in
            // transforma los datos aquí
        })]
    }
}
