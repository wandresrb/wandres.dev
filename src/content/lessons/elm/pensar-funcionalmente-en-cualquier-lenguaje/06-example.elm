-- La forma general, independiente del lenguaje:
--   decidir : Suceso -> Estado -> ( Estado, List Efecto )
--
-- Efecto es un tipo de datos, no una llamada.

type Efecto
    = PedirInforme IdInforme
    | GuardarEnDisco Ruta Contenido
    | Registrar Nivel String
    | Programar Milisegundos Suceso

decidir : Suceso -> Estado -> ( Estado, List Efecto )
decidir suceso estado =
    case suceso of
        PidioInforme id ->
            ( { estado | informe = Cargando }
            , [ PedirInforme id, Registrar Info "peticion iniciada" ]
            )

        LlegoInforme (Ok informe) ->
            ( { estado | informe = Lista informe }, [] )

        LlegoInforme (Err e) ->
            ( { estado | informe = Fallida e }
            , [ Registrar Aviso "fallo la peticion", Programar 3000 Reintentar ]
            )
