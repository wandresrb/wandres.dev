-- Reconstruye la rama entera cada vez que cambia la condicion
if model.editando then
    input [ value model.texto, onInput Escribio ] []

else
    span [ class "solo-lectura" ] [ text model.texto ]

-- Conserva el nodo real y aplica un parche de hechos
input
    [ value model.texto
    , onInput Escribio
    , readonly (not model.editando)
    ]
    []
