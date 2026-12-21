locationManager.onUpdate = { coord in
    Task { @MainActor in
        self.ultimaPosicion = coord
    }
}
