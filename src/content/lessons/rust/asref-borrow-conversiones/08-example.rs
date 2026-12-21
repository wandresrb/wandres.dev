// La firma que lo permite (esquematizada):
// fn get<Q>(&self, clave: &Q) -> Option<&V>
// where K: Borrow<Q>, Q: Hash + Eq + ?Sized

use std::collections::HashMap;

fn main() {
    let mut m: HashMap<String, i32> = HashMap::new();
    m.insert(String::from("uno"), 1);

    let v = m.get("uno");   // consulta con &str, no con &String
    assert_eq!(v, Some(&1));
}
