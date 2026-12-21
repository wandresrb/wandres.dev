// Antipatron: la clave vive junto al dato que protege
let cifrado = cifrar(token, con: claveEmbebida)
UserDefaults.standard.set(cifrado, forKey: "token")

// Correcto: el sistema custodia el secreto y su politica de acceso
try guardarSecreto(token, servicio: "api", cuenta: "sesion")
