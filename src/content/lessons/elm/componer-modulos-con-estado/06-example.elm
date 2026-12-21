-- El hijo declara que ocurrio, en terminos del dominio
type Evento
    = NadaRelevante
    | EligioFicha Ficha

update : Msg -> Model -> ( Model, Cmd Msg, Evento )

-- El padre decide que hacer con ese evento
Buscar sub ->
    let
        ( nuevo, cmd, evento ) =
            Buscador.update sub model.buscador
    in
    case evento of
        Buscador.NadaRelevante ->
            ( { model | buscador = nuevo }, Cmd.map Buscar cmd )

        Buscador.EligioFicha ficha ->
            abrirDetalle ficha { model | buscador = nuevo }
