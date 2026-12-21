func restaurar() async {
    do {
        try await AppStore.sync()   // pide autenticacion al usuario
        await derechos.recalcular()
    } catch {
        // El usuario cancelo la autenticacion: no es un fallo que reportar
    }
}
