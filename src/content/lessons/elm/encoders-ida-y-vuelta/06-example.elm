-- Cuerpo de una peticion
guardarEvento : Evento -> Cmd Msg
guardarEvento evento =
    Http.post
        { url = "/api/eventos"
        , body = Http.jsonBody (codificarEvento evento)
        , expect = Http.expectJson Guardado eventoDecoder
        }

-- O a texto plano, con sangria elegida
E.encode 2 (codificarEvento Cierre)
