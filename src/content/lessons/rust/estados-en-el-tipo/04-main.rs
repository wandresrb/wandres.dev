fn main() {
    let r = Reproductor {
        cancion: String::from("Clair de lune"),
        sonando: true,
        pausado: true,
        segundo: 42,
    };
    if r.sonando {
        println!("{}: sonando, segundo {}", r.cancion, r.segundo);
    } else if r.pausado {
        println!("{}: en pausa en el segundo {}", r.cancion, r.segundo);
    } else {
        println!("{}: detenido", r.cancion);
    }
}
