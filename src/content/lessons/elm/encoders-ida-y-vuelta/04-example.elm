codificarEvento : Evento -> E.Value
codificarEvento evento =
    case evento of
        Clic x y ->
            E.object
                [ ( "tipo", E.string "clic" )
                , ( "x", E.int x )
                , ( "y", E.int y )
                ]

        Tecla codigo ->
            E.object
                [ ( "tipo", E.string "tecla" )
                , ( "codigo", E.string codigo )
                ]

        Cierre ->
            E.object [ ( "tipo", E.string "cierre" ) ]
