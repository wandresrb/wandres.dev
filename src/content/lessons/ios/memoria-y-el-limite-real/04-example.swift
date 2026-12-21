// Recorrer por lotes en lugar de materializar el conjunto completo
var descriptor = FetchDescriptor<Nota>(sortBy: [SortDescriptor(\.fecha)])
descriptor.fetchLimit = 200
var offset = 0
while true {
    descriptor.fetchOffset = offset
    let lote = try contexto.fetch(descriptor)
    if lote.isEmpty { break }
    procesar(lote)
    offset += lote.count
    contexto.rollback()   // suelta los objetos ya procesados
}
