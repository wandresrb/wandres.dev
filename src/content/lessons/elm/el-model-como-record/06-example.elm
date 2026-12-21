-- Los tres campos correlacionados desaparecen en un solo tipo
type EstadoUsuarios
    = NoSolicitado
    | Cargando
    | Fallo String
    | Cargados (List Usuario)

type alias Model =
    { textoBusqueda : String
    , usuarios : EstadoUsuarios
    , seleccionado : Maybe Int
    }

-- La vista ya no puede olvidarse de un caso: el compilador lo exige
verLista : Model -> Html Msg
verLista m =
    case m.usuarios of
        NoSolicitado ->
            text "Escribe algo para buscar"

        Cargando ->
            text "Cargando"

        Fallo motivo ->
            text ("Ha fallado: " ++ motivo)

        Cargados lista ->
            ul [] (List.map verUsuario lista)
