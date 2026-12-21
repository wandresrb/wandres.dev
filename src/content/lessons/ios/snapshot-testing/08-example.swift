// Politica por defecto: graba solo lo que no existe, nunca lo que difiere.
withSnapshotTesting(record: .missing) {
    assertSnapshot(of: FichaTarea(tarea: .ejemploLargo), as: .image)
}
