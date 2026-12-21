fn clasifica(c: char) -> &'static str {
    match c {
        'a' | 'e' | 'i' | 'o' | 'u' => "vocal",
        'a'..='z' => "consonante",
        '0'..='9' => "dígito",
        ' ' | '\t' | '\n' => "espacio",
        _ => "otro",
    }
}
