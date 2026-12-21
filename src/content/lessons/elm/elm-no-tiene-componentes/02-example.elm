-- Reutilizar apariencia: una funcion, nada mas
verPrecio : Centimos -> Html msg

-- Encapsular: un modulo que no deja construir un valor invalido
module Centimos exposing (Centimos, deEntero, aTexto)

-- Guardar estado: un campo y sus mensajes, en el nivel que corresponda
type alias Model =
    { cesta : Cesta, cuponAbierto : Bool }
