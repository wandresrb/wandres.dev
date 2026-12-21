fn main() {
    let mut v = vec![1, 2, 3];
    for _ in 0..3 {
        let ultimo = &v[v.len() - 1]; // préstamo compartido en esta iteración
        let copia = *ultimo;          // último uso: el préstamo muere aquí
        v.push(copia);                // OK: cada vuelta empieza sin préstamo vivo
    }
    println!("{v:?}"); // [1, 2, 3, 3, 3, 3]
}
