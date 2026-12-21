-- Cuarto principio: el dato externo se convierte en dominio al entrar
type Correo
    = Correo String

-- El unico constructor publico valida. Fuera del modulo
-- no hay forma de fabricar un Correo que no haya pasado por aqui.
desdeTexto : String -> Result String Correo
desdeTexto texto =
    if String.contains "@" texto then
        Ok (Correo (String.toLower (String.trim texto)))

    else
        Err "formato invalido"

aTexto : Correo -> String
aTexto (Correo valor) =
    valor
