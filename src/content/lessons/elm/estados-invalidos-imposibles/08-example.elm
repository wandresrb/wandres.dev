module Correo exposing (Correo, desdeTexto, aTexto)

type Correo
    = Correo String

desdeTexto : String -> Maybe Correo
desdeTexto texto =
    if String.contains "@" texto then
        Just (Correo texto)

    else
        Nothing
