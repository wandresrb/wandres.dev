use std::collections::HashMap;

fn main() {
    let mut edad: HashMap<String, u32> = HashMap::new();
    edad.insert(String::from("Ada"), 36);
    let previo = edad.insert(String::from("Ada"), 37); // Some(36): sobrescribe
    assert_eq!(previo, Some(36));

    if let Some(a) = edad.get("Ada") {          // get acepta &str, no solo &String
        println!("Ada tiene {a}");
    }
    println!("existe Alan: {}", edad.contains_key("Alan")); // false
    edad.remove("Ada");                          // Option<u32> con el valor quitado

    for (nombre, a) in &edad {                   // orden NO especificado
        println!("{nombre}: {a}");
    }
}
