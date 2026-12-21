// En 2024, este impl Trait captura 'a automáticamente.
fn nombres<'a>(v: &'a [String]) -> impl Iterator<Item = &'a str> {
    v.iter().map(|s| s.as_str())
}

// Y con use<> acotas la captura a lo estrictamente necesario:
fn ids<'a>(v: &'a [u32]) -> impl Iterator<Item = u32> + use<'a> {
    v.iter().copied()
}
