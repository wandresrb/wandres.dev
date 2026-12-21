-- Ancho: nada impide pasar un correo donde se espera un identificador
registrar : String -> String -> Bool -> Resultado

-- Estrecho: cada argumento solo admite lo que significa
type Correo
    = Correo String

type Alias
    = Alias String

type Consentimiento
    = Aceptado
    | Rechazado

registrar : Correo -> Alias -> Consentimiento -> Resultado
