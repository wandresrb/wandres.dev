-- Cada causa tiene nombre propio y lleva consigo lo que la explica
type ErrorRegistro
    = CorreoSinArroba String
    | ClaveDemasiadoCorta Int
    | ClaveSinNumeros
    | UsuarioYaExiste String
    | ServidorNoDisponible { intentos : Int, codigo : Int }

registrar : Formulario -> Result ErrorRegistro Usuario
