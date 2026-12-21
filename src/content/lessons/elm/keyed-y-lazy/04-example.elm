-- Atajos para los contenedores habituales
Keyed.ul : List (Attribute msg) -> List ( String, Html msg ) -> Html msg
Keyed.ol : List (Attribute msg) -> List ( String, Html msg ) -> Html msg

-- El alcance de las claves es un solo nivel
grupos : List Grupo -> Html Msg
grupos gs =
    Keyed.ul [] (List.map (\g -> ( g.id, li [] [ listaTareas g.tareas ] )) gs)
