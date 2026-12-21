-- Parece estado del panel, es una funcion de la seleccion
verPanel : Maybe Id -> Panel -> Html msg
verPanel seleccionado panel =
    div [ classList [ ( "abierto", seleccionado == Just panel.id ) ] ]
        [ verContenido panel ]

-- Es estado, pero de la pantalla, no de la fila
type alias Model =
    { filas : List Fila, bajoElPuntero : Maybe Id }
