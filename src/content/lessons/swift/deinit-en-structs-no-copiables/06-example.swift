struct Diario: ~Copyable {
    consuming func cerrar() throws {
        // vaciar buferes; aqui si se puede propagar un error
        discard self
    }
    deinit {
        // ultimo recurso: intentar vaciar e ignorar el fallo
    }
}
