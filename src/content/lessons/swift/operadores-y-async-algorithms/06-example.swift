// Diez peticiones en serie, garantizando el orden
for await r in ids.map({ await api.detalle($0) }) { usar(r) }

// Diez peticiones solapadas, sin garantia de orden de llegada
try await withThrowingTaskGroup(of: Detalle.self) { grupo in
    for id in ids { grupo.addTask { try await api.detalle(id) } }
    for try await d in grupo { usar(d) }
}
