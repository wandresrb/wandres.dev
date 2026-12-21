use std::borrow::Cow;

fn normaliza(entrada: &str) -> Cow<'_, str> {
    if entrada.contains(' ') {
        Cow::Owned(entrada.replace(' ', "_"))  // asigna solo si hace falta
    } else {
        Cow::Borrowed(entrada)                 // sin coste: presta
    }
}
