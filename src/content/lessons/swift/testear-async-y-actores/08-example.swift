// exactamente tres veces
await confirmation(expectedCount: 3) { recibido in
    for _ in 0..<3 { await bus.publicar(.ping) }   // el suscriptor llama a recibido
}

// ninguna vez: verificar que algo NO ocurre
await confirmation(expectedCount: 0) { noDeberia in
    cache.alFallar = { noDeberia() }
    _ = await cache.valor(para: "clave-presente")
}
