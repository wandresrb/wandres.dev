Button("Cargar") {
    Task {
        let nombre = await obtenerUsuario()
        print(nombre)
    }
}
