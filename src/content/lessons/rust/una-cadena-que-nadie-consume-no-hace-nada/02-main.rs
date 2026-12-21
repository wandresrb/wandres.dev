fn main() {
    let palabras = vec![
        String::from("sol"),
        String::from("cielo"),
        String::from("mar"),
        String::from("montaña"),
        String::from("luz"),
    ];
    let mut largas = Vec::new();
    for p in &palabras {
        if p.len() > 3 {
            largas.push(p.to_uppercase());
        }
    }
    println!("{largas:?}");
}
