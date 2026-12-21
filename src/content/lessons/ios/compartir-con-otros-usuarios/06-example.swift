func windowScene(_ escena: UIWindowScene,
                 userDidAcceptCloudKitShareWith metadatos: CKShare.Metadata) {
    Task {
        do {
            try await esperarAlmacenListo()
            let aceptar = CKAcceptSharesOperation(shareMetadatas: [metadatos])
            aceptar.qualityOfService = .userInitiated
            try await ejecutar(aceptar, en: CKContainer(identifier: metadatos.containerIdentifier))
            await navegarA(metadatos.hierarchicalRootRecordID)
        } catch {
            await mostrarFalloDeInvitacion(error)
        }
    }
}
