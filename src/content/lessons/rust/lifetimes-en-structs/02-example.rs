struct Parser<'a> {
    input: &'a str,   // el struct NO posee el texto: lo mira prestado
    pos: usize,
}
