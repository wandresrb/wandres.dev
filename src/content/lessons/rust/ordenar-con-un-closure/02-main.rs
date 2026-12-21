use std::collections::HashMap;

fn main() {
    let texto = "el sol y el mar y el cielo y el sol";
    let mut veces: HashMap<String, usize> = HashMap::new();
    for palabra in texto.split(' ') {
        *veces.entry(palabra.to_string()).or_insert(0) += 1;
    }

    let mut pares: Vec<(String, usize)> = veces.into_iter().collect();
    pares.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    pares.truncate(3);
    println!("{pares:?}");
}
