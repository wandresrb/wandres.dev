module ContadorTest exposing (suite)

import Contador exposing (Model, Msg(..), update)
import Expect
import Test exposing (Test, describe, test)

base : Model
base =
    { cuenta = 0, limite = 10, bloqueado = False, historial = [] }

aplicar : Msg -> Model -> Model
aplicar msg modelo =
    Tuple.first (update msg modelo)

suite : Test
suite =
    describe "update"
        [ test "incrementar suma uno a la cuenta" <|
            \_ ->
                aplicar Incrementar base
                    |> .cuenta
                    |> Expect.equal 1
        , test "incrementar en el limite no pasa del limite" <|
            \_ ->
                aplicar Incrementar { base | cuenta = 10 }
                    |> .cuenta
                    |> Expect.equal 10
        , test "un contador bloqueado ignora los incrementos" <|
            \_ ->
                aplicar Incrementar { base | bloqueado = True }
                    |> Expect.equal { base | bloqueado = True }
        , test "reiniciar conserva el limite configurado" <|
            \_ ->
                aplicar Reiniciar { base | cuenta = 7, limite = 99 }
                    |> Expect.all
                        [ .cuenta >> Expect.equal 0
                        , .limite >> Expect.equal 99
                        ]
        ]
