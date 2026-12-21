-- Beneficio directo: una prueba sin dobles, sin red y sin esperas.

test "un fallo programa un reintento y deja constancia" <|
    \_ ->
        decidir (LlegoInforme (Err TiempoAgotado)) estadoCargando
            |> Expect.equal
                ( { estadoCargando | informe = Fallida TiempoAgotado }
                , [ Registrar Aviso "fallo la peticion"
                  , Programar 3000 Reintentar
                  ]
                )

-- La lista de efectos es un valor comparable. Eso es todo el truco,
-- y funciona igual en cualquier lenguaje con igualdad estructural.
