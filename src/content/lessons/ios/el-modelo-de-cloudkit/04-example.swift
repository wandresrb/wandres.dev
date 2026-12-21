let tarea = CKRecord(recordType: "Tarea", recordID: .init(recordName: UUID().uuidString, zoneID: zonaID))
tarea["titulo"] = "Revisar el esquema"
tarea["completada"] = 0 as Int64
tarea["proyecto"] = CKRecord.Reference(recordID: proyectoID, action: .deleteSelf)
tarea["adjunto"] = CKAsset(fileURL: urlEnDisco)

// Los metadatos de sistema permiten reconstruir el registro sin volver a bajarlo
let buffer = NSMutableData()
let codificador = NSKeyedArchiver(requiringSecureCoding: true)
tarea.encodeSystemFields(with: codificador)
codificador.finishEncoding()
persistirLocalmente(metadatos: buffer as Data)
