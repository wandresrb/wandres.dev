fn main() {
    let mut r = Reproductor::nuevo("Clair de lune");
    r.pausar();
    println!("{}: {}", r.cancion, r.describir());
    r.tocar();
    r.pausar();
    println!("{}: {}", r.cancion, r.describir());
    r.parar();
    println!("{}: {}", r.cancion, r.describir());
}
