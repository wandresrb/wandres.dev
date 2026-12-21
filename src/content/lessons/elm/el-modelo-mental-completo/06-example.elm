-- Un efecto es un valor con el nombre del mensaje de vuelta dentro.
Guardar borrador ->
    ( { modelo | estado = Guardando }
    , Http.post
        { url = "/api/borradores"
        , body = Http.jsonBody (codificarBorrador modelo.borrador)
        , expect = Http.expectJson GuardadoTerminado decodificarRecibo
        }
    )

-- GuardadoTerminado : Result Http.Error Recibo -> Msg
-- El fallo tambien vuelve como dato, por la misma puerta que el exito.
