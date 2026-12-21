use std::collections::HashMap;

#[derive(PartialEq, Eq, Hash)]   // los tres, y coherentes por construccion
struct Coord { x: i32, y: i32 }

fn main() {
    let mut m = HashMap::new();
    m.insert(Coord { x: 1, y: 2 }, "A");
    assert_eq!(m.get(&Coord { x: 1, y: 2 }), Some(&"A"));
}
