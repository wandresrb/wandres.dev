inicio : ProgramTest Model Msg Efecto
inicio =
    ProgramTest.createElement
        { init = Pagina.init
        , update = Pagina.update
        , view = Pagina.view
        }
        |> ProgramTest.withSimulatedEffects Pagina.simular
        |> ProgramTest.start ()

test "guardar un nombre valido muestra la confirmacion" <|
    \_ ->
        inicio
            |> ProgramTest.fillIn "nombre" "Nombre completo" "Ada Lovelace"
            |> ProgramTest.clickButton "Guardar"
            |> ProgramTest.simulateHttpOk
                "POST"
                "https://api.example.com/usuarios"
                "{ \"id\": 7 }"
            |> ProgramTest.expectViewHas [ text "Guardado correctamente" ]
