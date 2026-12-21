import Security

enum LlaveroError: Error { case estado(OSStatus) }

func guardarSecreto(_ dato: Data, servicio: String, cuenta: String) throws {
    let base: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: servicio,
        kSecAttrAccount as String: cuenta
    ]

    let atributos: [String: Any] = [
        kSecValueData as String: dato,
        kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    ]

    let estado = SecItemUpdate(base as CFDictionary, atributos as CFDictionary)
    if estado == errSecItemNotFound {
        var nuevo = base
        nuevo.merge(atributos) { _, nuevoValor in nuevoValor }
        let alta = SecItemAdd(nuevo as CFDictionary, nil)
        guard alta == errSecSuccess else { throw LlaveroError.estado(alta) }
    } else if estado != errSecSuccess {
        throw LlaveroError.estado(estado)
    }
}

func leerSecreto(servicio: String, cuenta: String) throws -> Data? {
    let consulta: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: servicio,
        kSecAttrAccount as String: cuenta,
        kSecReturnData as String: true,
        kSecMatchLimit as String: kSecMatchLimitOne
    ]
    var resultado: CFTypeRef?
    let estado = SecItemCopyMatching(consulta as CFDictionary, &resultado)
    if estado == errSecItemNotFound { return nil }
    guard estado == errSecSuccess else { throw LlaveroError.estado(estado) }
    return resultado as? Data
}
