struct Parser<'a> { input: &'a str }

// `'_` hace visible que Parser lleva un lifetime, resuelto por elisión:
fn crear(texto: &str) -> Parser<'_> {
    Parser { input: texto }
}
// aplicando las reglas: fn crear<'a>(texto: &'a str) -> Parser<'a>
