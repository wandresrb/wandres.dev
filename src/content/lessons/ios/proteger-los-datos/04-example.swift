let control = SecAccessControlCreateWithFlags(
    nil,
    kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly,
    [.privateKeyUsage, .biometryCurrentSet],
    nil
)!

var atributos: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrService as String: "com.ejemplo.sesion",
    kSecAttrAccount as String: "usuario",
    kSecValueData as String: secreto,
    kSecAttrAccessControl as String: control
]
let estado = SecItemAdd(atributos as CFDictionary, nil)
