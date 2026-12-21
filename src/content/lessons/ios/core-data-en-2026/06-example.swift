// Verificacion de paridad antes de habilitar la escritura
func verificarParidad(contexto: NSManagedObjectContext,
                      modelo: ModelContext) throws -> Bool {
    let peticion = NSFetchRequest<NSNumber>(entityName: "Nota")
    peticion.resultType = .countResultType
    let viejo = try contexto.count(for: NSFetchRequest<NSFetchRequestResult>(entityName: "Nota"))
    let nuevo = try modelo.fetchCount(FetchDescriptor<Nota>())
    return viejo == nuevo
}
