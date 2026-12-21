fn main() {
    let mut v = vec![1, 2, 3];
    let primero = &v[0];        // empieza la región de `primero`
    println!("{primero}");      // último uso: la región de `primero` TERMINA aquí
    v.push(4);                  // OK: ya no hay ninguna referencia compartida viva
    println!("{v:?}");          // [1, 2, 3, 4]
}
