let peticion = NSBatchDeleteRequest(
    fetchRequest: NSFetchRequest<NSFetchRequestResult>(entityName: "Nota")
)
peticion.resultType = .resultTypeObjectIDs

let resultado = try contexto.execute(peticion) as? NSBatchDeleteResult
if let ids = resultado?.result as? [NSManagedObjectID] {
    NSManagedObjectContext.mergeChanges(
        fromRemoteContextSave: [NSDeletedObjectsKey: ids],
        into: [contexto]
    )
}
