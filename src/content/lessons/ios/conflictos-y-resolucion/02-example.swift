do {
    _ = try await db.modifyRecords(saving: [registro], deleting: [],
                                   savePolicy: .ifServerRecordUnchanged, atomically: true)
} catch let error as CKError where error.code == .serverRecordChanged {
    guard
        let servidor = error.userInfo[CKRecordChangedErrorServerRecordKey] as? CKRecord,
        let cliente = error.userInfo[CKRecordChangedErrorClientRecordKey] as? CKRecord,
        let ancestro = error.userInfo[CKRecordChangedErrorAncestorRecordKey] as? CKRecord
    else { throw error }

    let fusionado = fusionar(servidor: servidor, cliente: cliente, ancestro: ancestro)
    _ = try await db.modifyRecords(saving: [fusionado], deleting: [],
                                   savePolicy: .ifServerRecordUnchanged, atomically: true)
}
