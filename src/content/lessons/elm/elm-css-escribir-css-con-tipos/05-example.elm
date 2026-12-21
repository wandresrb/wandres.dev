tarjeta : Bool -> List Style
tarjeta destacada =
    [ padding (Tema.espacio 4)
    , backgroundColor Tema.superficie
    , color Tema.texto
    , borderRadius (px 8)
    ]
        ++ (if destacada then
                [ borderLeft3 (px 3) solid Tema.acento ]

            else
                []
           )
