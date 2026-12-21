sesion.completionHandler = { resultado in
    Task { @MainActor in
        self.estado = .exito(resultado)
    }
}
