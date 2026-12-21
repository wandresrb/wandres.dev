use std::collections::HashMap;

fn main() {
    let mut veces = HashMap::new();
    veces.insert(String::from("sol"), 2);
    veces.insert(String::from("mar"), 1);
    veces.insert(String::from("luz"), 4);

    println!("{:?}", veces.get("mar"));
    println!("{:?}", veces.get("pan"));

    for (palabra, n) in &veces {
        println!("{palabra}: {n}");
    }
}
