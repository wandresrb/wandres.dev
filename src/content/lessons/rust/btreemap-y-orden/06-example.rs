use std::collections::BTreeSet;

fn main() {
    let mut s: BTreeSet<i32> = [40, 10, 30, 20, 10].into_iter().collect();
    // Los duplicados se funden y queda ordenado: {10, 20, 30, 40}
    println!("{:?}", s);
    println!("min {:?} max {:?}", s.first(), s.last()); // Some(10) Some(40)

    for x in s.range(15..35) {   // elementos en un intervalo, en orden
        println!("{x}");          // 20, 30
    }
    s.insert(25);
}
