module Generadores exposing (usuario)

import Fuzz exposing (Fuzzer)
import Usuario exposing (Plan(..), Usuario)

plan : Fuzzer Plan
plan =
    Fuzz.oneOf
        [ Fuzz.constant Gratuito
        , Fuzz.map Pago (Fuzz.intRange 1 120)
        , Fuzz.constant Suspendido
        ]

usuario : Fuzzer Usuario
usuario =
    Fuzz.map3 Usuario
        (Fuzz.stringOfLengthBetween 1 40)
        (Fuzz.intRange 18 120)
        plan
