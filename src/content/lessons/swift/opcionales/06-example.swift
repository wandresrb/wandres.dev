func saludar(a nombre: String?) {
    guard let nombre else {
        print("No hay nombre, salgo")
        return
    }
    // a partir de aquí 'nombre' es String, en toda la función
    print("Hola, \(nombre)")
}
