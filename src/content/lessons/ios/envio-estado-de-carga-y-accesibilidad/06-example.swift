private func aplicar(_ error: ErrorServidor) {
    for (campo, mensaje) in error.porCampo {
        erroresRemotos[campo] = mensaje
        madurados.insert(campo)
    }
    campoActivo = error.porCampo.keys.first
}
