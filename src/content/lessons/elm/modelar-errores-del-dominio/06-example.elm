-- Cada capa conserva su vocabulario y el nivel superior las agrupa
type ErrorApp
    = DeValidacion ErrorRegistro
    | DeRed Http.Error
    | DeFormato Decode.Error

-- mapError adapta la causa sin tocar el exito
guardar : Formulario -> Result ErrorApp Usuario
guardar formulario =
    validar formulario
        |> Result.mapError DeValidacion
        |> Result.andThen (\usuario -> enviar usuario |> Result.mapError DeRed)
