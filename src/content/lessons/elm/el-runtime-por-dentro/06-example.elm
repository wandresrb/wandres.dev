type Msg
    = Escribio String
    | Respondio Int (Result Http.Error (List Item))

update msg model =
    case msg of
        Escribio texto ->
            let
                token =
                    model.token + 1
            in
            ( { model | consulta = texto, token = token }
            , buscar token texto
            )

        Respondio token resultado ->
            if token /= model.token then
                -- Llego tarde: describe un estado que ya no existe
                ( model, Cmd.none )

            else
                ( aplicar resultado model, Cmd.none )
