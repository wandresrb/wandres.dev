fn main() {
    let mut v = vec![1, 2, 3];
    let primero = &v[0];          // préstamo compartido
    println!("{primero}");        // último uso REAL de `primero`
    v.push(4);                    // bajo el modelo léxico: ERROR, `primero` sigue "viva"
    println!("{v:?}");
}
