@Test func elCacheAguantaAccesoConcurrente() async {
    let cache = Cache()
    await withTaskGroup(of: Void.self) { grupo in
        for i in 0..<1_000 {
            grupo.addTask { await cache.guardar(valor: i, en: "clave\(i % 8)") }
        }
    }
    #expect(await cache.recuento == 8)
}
