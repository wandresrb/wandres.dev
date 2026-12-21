fn main() {
    let texto = String::from("INFO uno\nWARN dos");
    let mut lector = Lector::new(&texto);
    let primera = lector.siguiente();
    let segunda = lector.siguiente();
    println!("{primera:?} {segunda:?}");
}
