-- La presentacion vive separada del diagnostico
mensajeParaUsuario : ErrorRegistro -> String
mensajeParaUsuario error =
    case error of
        CorreoSinArroba texto ->
            "El correo " ++ texto ++ " no tiene un formato valido"

        ClaveDemasiadoCorta longitud ->
            "La clave tiene " ++ String.fromInt longitud ++ " caracteres y necesita ocho"

        ClaveSinNumeros ->
            "La clave debe incluir al menos un numero"

        UsuarioYaExiste nombre ->
            "Ya existe una cuenta con el nombre " ++ nombre

        ServidorNoDisponible _ ->
            "No hemos podido conectar. Intentalo de nuevo en unos minutos"
