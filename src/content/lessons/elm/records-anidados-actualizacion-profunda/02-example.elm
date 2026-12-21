type alias Modelo =
    { usuario : Usuario, tema : Tema }

type alias Usuario =
    { nombre : String, ajustes : Ajustes }

type alias Ajustes =
    { idioma : String, notificaciones : Notificaciones }

type alias Notificaciones =
    { correo : Bool, movil : Bool }

-- Cambiar un booleano del fondo obliga a reconstruir todo el camino
activarMovil : Modelo -> Modelo
activarMovil modelo =
    let
        u =
            modelo.usuario

        a =
            u.ajustes

        n =
            a.notificaciones
    in
    { modelo
        | usuario =
            { u
                | ajustes =
                    { a | notificaciones = { n | movil = True } }
            }
    }
