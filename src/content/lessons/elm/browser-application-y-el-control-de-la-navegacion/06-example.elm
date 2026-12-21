view : Model -> Browser.Document Msg
view model =
    { title = Route.titulo model.ruta
    , body =
        [ nav []
            [ a [ href (Route.toString Route.Inicio) ] [ text "Inicio" ]
            , a [ href (Route.toString Route.Articulos) ] [ text "Articulos" ]
            , a [ href "https://elm-lang.org" ] [ text "Elm" ]
            ]
        , main_ [] [ verPagina model ]
        ]
    }
