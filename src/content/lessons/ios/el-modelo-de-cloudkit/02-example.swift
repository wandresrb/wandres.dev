let db = CKContainer(identifier: "iCloud.com.tuequipo.MiApp").privateCloudDatabase
let zonaID = CKRecordZone.ID(zoneName: "Principal", ownerName: CKCurrentUserDefaultName)

// Crear la zona una sola vez y recordar que ya existe
_ = try await db.modifyRecordZones(saving: [CKRecordZone(zoneID: zonaID)], deleting: [])

// Escritura atomica: o entran los tres o no entra ninguno
let (guardados, _) = try await db.modifyRecords(
    saving: [factura, linea1, linea2],
    deleting: [],
    savePolicy: .ifServerRecordUnchanged,
    atomically: true
)
