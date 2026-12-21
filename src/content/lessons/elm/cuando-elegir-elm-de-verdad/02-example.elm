-- Adopcion por frontera: el modulo critico vive dentro de la pagina existente
main : Program Configuracion Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view = view
        }

-- Fuera queda todo lo demas. La frontera es el contrato de banderas y ports,
-- y su tamano es exactamente lo que hay que revisar en la decision.
