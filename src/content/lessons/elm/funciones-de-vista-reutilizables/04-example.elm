module Boton exposing (Config, primario, secundario, deshabilitado, ver)

type Config msg
    = Config { estilo : Estilo, activo : Bool, alPulsar : msg }

primario : msg -> Config msg
primario alPulsar =
    Config { estilo = Primario, activo = True, alPulsar = alPulsar }

deshabilitado : Config msg -> Config msg
deshabilitado (Config c) =
    Config { c | activo = False }

ver : Config msg -> String -> Html msg
ver (Config c) etiqueta =
    button
        [ classList [ ( "primario", c.estilo == Primario ) ]
        , disabled (not c.activo)
        , onClick c.alPulsar
        ]
        [ text etiqueta ]
