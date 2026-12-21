await withTaskGroup(of: Result<Documento, Error>.self) { grupo in
    for id in ids {
        grupo.addTask {
            do    { return .success(try await descargar(id)) }
            catch { return .failure(error) }
        }
    }
    var ok: [Documento] = []
    var fallos: [Error] = []
    for await r in grupo {
        switch r {
        case .success(let d): ok.append(d)
        case .failure(let e): fallos.append(e)
        }
    }
    return Informe(exitos: ok, errores: fallos)
}
