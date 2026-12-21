fn main() {
    let mut v = vec![1, 2, 3];
    let r = &mut v;      // préstamo exclusivo
    r.push(4);
    // mientras r viva, no puedes tomar otro & ni &mut de v
    println!("{v:?}");   // aquí r ya no se usa: v vuelve a estar libre
}
