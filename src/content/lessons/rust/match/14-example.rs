let texto = Some(String::from("hola"));
match &texto {
    Some(s) => println!("{} letras", s.len()), // s: &String, no mueve
    None => {}
}
// `texto` sigue disponible aquí: el match solo prestó
