-- Dos tipos que hoy tienen equivalente exacto en Swift, Kotlin, Rust y TypeScript
type Maybe a
    = Nothing
    | Just a

type Result error valor
    = Err error
    | Ok valor

-- La consecuencia practica: el fallo esta en la firma, no en la documentacion
buscarUsuario : Id -> Result String Usuario
