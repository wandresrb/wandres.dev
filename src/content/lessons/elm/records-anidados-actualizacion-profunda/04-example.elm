-- Aplanado: los campos suben al modelo con nombres cualificados
type alias Modelo =
    { nombreUsuario : String
    , idioma : String
    , notificacionesCorreo : Bool
    , notificacionesMovil : Bool
    , tema : Tema
    }

-- La misma operacion de antes, ahora en una linea
activarMovil : Modelo -> Modelo
activarMovil modelo =
    { modelo | notificacionesMovil = True }
