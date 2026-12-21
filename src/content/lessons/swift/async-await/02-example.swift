func obtenerUsuario() async -> String {
    // simula una espera (una red, un disco…)
    try? await Task.sleep(for: .seconds(1))
    return "William"
}

// llamarla:
let nombre = await obtenerUsuario()
print("Hola, \(nombre)")
