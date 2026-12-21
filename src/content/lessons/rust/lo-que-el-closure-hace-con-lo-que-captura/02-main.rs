fn main() {
    let mut miradas = 0;
    let mut larga = |p: &str| {
        miradas += 1;
        p.len() > 3
    };
    println!("{}", larga("sol"));
    println!("{miradas}");
    println!("{}", larga("cielo"));
}
