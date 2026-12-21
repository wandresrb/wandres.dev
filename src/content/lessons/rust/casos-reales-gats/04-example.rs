fn cuenta<C: Coleccion>(c: &C) -> usize {
    let mut n = 0;
    for _ in c.iter() { n += 1; }   // funciona para Vec, para tu tipo, para cualquiera
    n
}
