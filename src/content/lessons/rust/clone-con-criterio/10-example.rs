use std::borrow::Cow;

// Solo asigna memoria si hay algo que corregir; si no, presta la entrada intacta.
fn normalizar(entrada: &str) -> Cow<str> {
    if entrada.contains(' ') {
        Cow::Owned(entrada.replace(' ', "_")) // clona solo cuando hace falta
    } else {
        Cow::Borrowed(entrada)                // el caso común: cero asignaciones
    }
}
