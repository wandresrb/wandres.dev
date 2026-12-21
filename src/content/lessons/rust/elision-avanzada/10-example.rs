// El tipo oculto NO usa 'b, pero el defecto de 2024 lo capturaria. use<> lo excluye:
fn solo_a<'a, 'b>(a: &'a str, _b: &'b str) -> impl Iterator<Item = char> + use<'a> {
    a.chars()
}
