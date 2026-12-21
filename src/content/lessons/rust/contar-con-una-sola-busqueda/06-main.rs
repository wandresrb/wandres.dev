use std::collections::HashMap;

fn main() {
    let texto = "el sol y el mar y el cielo";
    let mut veces: HashMap<String, usize> = HashMap::new();
    for palabra in texto.split(' ') {
        *veces.entry(palabra.to_string()).or_insert(0) += 1;
    }
    println!("{:?} {:?}", veces.get("el"), veces.get("cielo"));
}
