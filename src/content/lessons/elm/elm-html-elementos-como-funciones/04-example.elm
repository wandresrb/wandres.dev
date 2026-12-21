-- Un fragmento reutilizable es solo una funcion
campo : String -> List (Html msg) -> Html msg
campo etiqueta contenido =
    div [ class "campo" ]
        (label [ class "etiqueta" ] [ text etiqueta ] :: contenido)

-- Y se usa como cualquier otra funcion
formulario : Html msg
formulario =
    div [ class "formulario" ]
        [ campo "Nombre" [ input [ type_ "text" ] [] ]
        , campo "Correo" [ input [ type_ "email" ] [] ]
        ]
