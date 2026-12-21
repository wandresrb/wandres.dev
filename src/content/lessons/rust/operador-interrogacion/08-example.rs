fn primera_letra_mayus(s: &str) -> Option<char> {
    let primera = s.chars().next()?;   // si la cadena está vacía, return None
    Some(primera.to_ascii_uppercase())
}
