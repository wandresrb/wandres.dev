let consulta = CKQuery(recordType: "Tarea", predicate: NSPredicate(format: "completada == 0"))
consulta.sortDescriptors = [NSSortDescriptor(key: "creacion", ascending: false)]

var (coincidencias, cursor) = try await db.records(matching: consulta, inZoneWith: zonaID)
while let siguiente = cursor {
    let pagina = try await db.records(continuingMatchFrom: siguiente)
    coincidencias += pagina.matchResults
    cursor = pagina.queryCursor
}

// Suscripcion de zona: el servidor avisa y el cliente decide que baja
let sub = CKRecordZoneSubscription(zoneID: zonaID, subscriptionID: "zona-principal")
let info = CKSubscription.NotificationInfo()
info.shouldSendContentAvailable = true          // aviso silencioso, sin interrumpir
sub.notificationInfo = info
_ = try await db.modifySubscriptions(saving: [sub], deleting: [])
