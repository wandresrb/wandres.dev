module Tema exposing (acento, espacio, superficie, texto)

import Css exposing (Color, Rem, hex, rem)

espacio : Int -> Rem
espacio n =
    rem (0.25 * toFloat n)

acento : Color
acento =
    hex "cba6f7"

superficie : Color
superficie =
    hex "1e1e2e"

texto : Color
texto =
    hex "cdd6f4"
