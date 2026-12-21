use std::collections::HashSet;

fn main() {
    let mut vistos: HashSet<&str> = HashSet::new();
    assert!(vistos.insert("a"));   // true: era nuevo
    assert!(!vistos.insert("a"));  // false: ya estaba, no se duplica
    println!("{}", vistos.contains("a")); // true, en O(1) medio

    // Operaciones de conjunto, directas:
    let a: HashSet<i32> = [1, 2, 3].into_iter().collect();
    let b: HashSet<i32> = [2, 3, 4].into_iter().collect();
    let comun: Vec<_> = a.intersection(&b).collect();      // 2 y 3
    let solo_a: Vec<_> = a.difference(&b).collect();        // 1
    println!("{comun:?} {solo_a:?}");
}
