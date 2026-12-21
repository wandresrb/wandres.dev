-- if es una expresion: sirve como hijo directo
resumen : List Tarea -> Html Msg
resumen tareas =
    if List.isEmpty tareas then
        p [ class "vacio" ] [ text "No hay nada pendiente" ]

    else
        p [] [ text (String.fromInt (List.length tareas)) ]

-- case obliga a dibujar todos los estados posibles
cuerpo : Model -> Html Msg
cuerpo model =
    case model.peticion of
        Cargando ->
            spinner

        Fallo error ->
            aviso (descripcionDe error)

        Listo datos ->
            tabla datos
