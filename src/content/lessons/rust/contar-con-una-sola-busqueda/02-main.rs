use std::collections::HashMap;

fn main() {
    let texto = "el sol y el mar y el cielo";
    let mut veces: HashMap<String, usize> = HashMap::new();
    for palabra in texto.split(' ') {
        match veces.get_mut(palabra) {
            Some(n) => *n += 1,
            None => {
                veces.insert(palabra.to_string(), 1);
            }
        }
    }
    println!("{:?} {:?}", veces.get("el"), veces.get("cielo"));
}
