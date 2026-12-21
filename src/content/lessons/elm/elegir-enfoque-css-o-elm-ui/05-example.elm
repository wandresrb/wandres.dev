type alias Tema =
    { fondo : Color, texto : Color, acento : Color }

verTarjeta : Tema -> Articulo -> Element msg
verTarjeta tema articulo =
    column
        [ Background.color tema.fondo
        , Font.color tema.texto
        , padding 16
        , spacing 8
        ]
        [ el [ Font.color tema.acento ] (text articulo.titulo)
        , paragraph [] [ text articulo.resumen ]
        ]
