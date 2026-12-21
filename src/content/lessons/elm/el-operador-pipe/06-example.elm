-- La definicion, igual de escueta
(<|) : (a -> b) -> a -> b
(<|) funcion valor =
    funcion valor

-- Sin el operador: el parentesis se abre arriba y se cierra muy abajo
text (String.fromInt (List.length modelo.tareas))

-- Con el operador: sin parentesis de cierre pendientes
text <| String.fromInt <| List.length modelo.tareas

-- Su uso mas habitual y mas legitimo, en vistas y en comandos
div [ class "aviso" ]
    [ text <| "Quedan " ++ String.fromInt restantes ++ " tareas" ]
