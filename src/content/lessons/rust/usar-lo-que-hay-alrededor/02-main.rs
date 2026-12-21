fn main() {
    let palabras = vec![
        String::from("sol"),
        String::from("cielo"),
        String::from("montaña"),
    ];
    let minimo = 5;

    fn larga(p: &&String) -> bool {
        p.len() >= minimo
    }

    let largas: Vec<&String> = palabras.iter().filter(larga).collect();
    println!("{largas:?}");
}
