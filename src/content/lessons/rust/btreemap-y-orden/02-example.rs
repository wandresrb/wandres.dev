use std::collections::BTreeMap;

fn main() {
    let mut m = BTreeMap::new();
    m.insert(30, "treinta");
    m.insert(10, "diez");
    m.insert(20, "veinte");

    for (k, v) in &m {
        println!("{k}: {v}");   // 10, 20, 30 SIEMPRE en ese orden
    }
    println!("{:?}", m.get(&20)); // Some("veinte"), en O(log n)
}
