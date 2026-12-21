// Lo que escribes:
fn primera_palabra(s: &str) -> &str {
    match s.find(' ') { Some(i) => &s[..i], None => s }
}

// Lo que el compilador razona tras aplicar las reglas 1 y 2:
fn primera_palabra<'a>(s: &'a str) -> &'a str { /* ... */ }
