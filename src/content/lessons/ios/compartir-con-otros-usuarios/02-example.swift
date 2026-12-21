// Compartir una jerarquia con raiz explicita
let comparticion = CKShare(rootRecord: proyecto)
comparticion[CKShare.SystemFieldKey.title] = "Proyecto de mudanza"
comparticion.publicPermission = .none          // solo por invitacion nominal

let (guardados, _) = try await db.modifyRecords(
    saving: [proyecto, comparticion], deleting: [], atomically: true
)

// Compartir una zona completa: todo lo que caiga dentro queda incluido
let deZona = CKShare(recordZoneID: zonaID)
deZona.publicPermission = .readOnly            // cualquiera con el enlace puede leer
