type Conexion
    = EnLinea
    | SinRed

type Sesion
    = Autenticado Usuario
    | Anonimo

accion : Conexion -> Sesion -> String
accion conexion sesion =
    case ( conexion, sesion ) of
        ( EnLinea, Autenticado usuario ) ->
            "Sincronizando los datos de " ++ usuario.nombre

        ( EnLinea, Anonimo ) ->
            "Mostrando el formulario de acceso"

        ( SinRed, Autenticado _ ) ->
            "Trabajando con la copia local"

        ( SinRed, Anonimo ) ->
            "Sin red y sin sesion: solo lectura"
