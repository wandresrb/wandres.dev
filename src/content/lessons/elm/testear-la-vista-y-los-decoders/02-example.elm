module VistaTest exposing (suite)

import Html.Attributes as A
import Lista exposing (view)
import Test exposing (Test, describe, test)
import Test.Html.Query as Query
import Test.Html.Selector exposing (attribute, class, tag, text)

suite : Test
suite =
    describe "view"
        [ test "sin elementos muestra el estado vacio" <|
            \_ ->
                view { items = [], cargando = False, error = Nothing }
                    |> Query.fromHtml
                    |> Query.has [ text "Todavia no hay nada aqui" ]
        , test "pinta una fila por elemento" <|
            \_ ->
                view { items = [ "uno", "dos", "tres" ], cargando = False, error = Nothing }
                    |> Query.fromHtml
                    |> Query.findAll [ tag "li" ]
                    |> Query.count (\n -> Expect.equal 3 n)
        , test "mientras carga desactiva el boton" <|
            \_ ->
                view { items = [], cargando = True, error = Nothing }
                    |> Query.fromHtml
                    |> Query.find [ tag "button" ]
                    |> Query.has [ attribute (A.disabled True) ]
        ]
