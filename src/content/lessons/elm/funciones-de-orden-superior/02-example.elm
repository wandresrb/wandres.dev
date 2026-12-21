-- map : (a -> b) -> List a -> List b
-- Conserva la longitud, cambia los elementos
List.map (\n -> n * 2) [ 1, 2, 3 ]        -- [ 2, 4, 6 ]
List.map .nombre usuarios                 -- List String

-- filter : (a -> Bool) -> List a -> List a
-- Conserva los elementos, cambia la longitud
List.filter (\n -> n > 2) [ 1, 2, 3, 4 ]  -- [ 3, 4 ]

-- El bucle imperativo tipico hacia ambas cosas mezcladas;
-- aqui se leen como dos intenciones separadas
usuarios
    |> List.filter .activo
    |> List.map .correo
