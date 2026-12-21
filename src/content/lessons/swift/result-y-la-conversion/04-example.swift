let resultados: [Result<Documento, ErrorDeAnalisis>] = rutas.map { ruta in
    Result { try analizar(ruta) }
}

let logrados = resultados.compactMap { try? $0.get() }
let fallidos = resultados.compactMap { resultado -> ErrorDeAnalisis? in
    guard case .failure(let e) = resultado else { return nil }
    return e
}
