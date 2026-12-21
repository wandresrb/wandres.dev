fn main() {
    let mut v = Vec::new();  // ¿Vec de qué? aún no se sabe
    v.push(3i32);            // ahora sí: el push fija v como Vec<i32>
    println!("{v:?}");
}
