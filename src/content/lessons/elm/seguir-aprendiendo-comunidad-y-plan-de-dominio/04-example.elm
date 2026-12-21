-- Lo que un framework de rutas automatiza, escrito a mano una vez.

type Pagina
    = PaginaInicio
    | PaginaInformes Informes.Model
    | PaginaDetalle Detalle.Model
    | PaginaNoEncontrada

type Msg
    = CambioLaUrl Url
    | PidioNavegar UrlRequest
    | MsgInformes Informes.Msg
    | MsgDetalle Detalle.Msg

update : Msg -> Model -> ( Model, Cmd Msg )
update msg modelo =
    case ( msg, modelo.pagina ) of
        ( MsgInformes hijo, PaginaInformes estadoHijo ) ->
            Informes.update hijo estadoHijo
                |> conPagina modelo PaginaInformes MsgInformes

        ( CambioLaUrl url, _ ) ->
            irA (Route.desdeUrl url) modelo

        _ ->
            ( modelo, Cmd.none )
