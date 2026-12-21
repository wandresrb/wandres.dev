vistaMapa : Model -> Html Msg
vistaMapa model =
    Html.node "mapa-leaflet"
        [ attribute "lat" (String.fromFloat model.lat)
        , attribute "lon" (String.fromFloat model.lon)
        , Html.Events.on "centro-movido" decodificadorCentro
        ]
        []

decodificadorCentro : Json.Decode.Decoder Msg
decodificadorCentro =
    Json.Decode.map2 CentroMovido
        (Json.Decode.at [ "detail", "lat" ] Json.Decode.float)
        (Json.Decode.at [ "detail", "lon" ] Json.Decode.float)
