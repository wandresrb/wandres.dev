use std::borrow::Cow;

// Devuelve prestado si no hay nada que cambiar; solo asigna cuando debe.
fn normaliza(entrada: &str) -> Cow<'_, str> {
    if entrada.contains(' ') {
        Cow::Owned(entrada.replace(' ', "_"))   // hubo que cambiar: asigna
    } else {
        Cow::Borrowed(entrada)                    // caso comun: cero asignaciones
    }
}
