// Un fichero que solo tiene sentido con el usuario delante.
try datos.write(to: url, options: [.atomic, .completeFileProtection])

// Un fichero que una tarea en segundo plano debe leer con la pantalla bloqueada.
try FileManager.default.setAttributes(
    [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication],
    ofItemAtPath: url.path
)
