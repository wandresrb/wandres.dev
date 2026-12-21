// mal: nadie cancela esto
.onAppear {
    Task { self.datos = await api.cargar() }
}

// bien: SwiftUI cancela al desaparecer
.task {
    datos = await api.cargar()
}
