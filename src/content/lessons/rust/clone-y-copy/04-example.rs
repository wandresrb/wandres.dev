#[derive(Debug, Clone, Copy)]
struct Punto {
    x: i32,
    y: i32,
}

fn main() {
    let p = Punto { x: 1, y: 2 };
    let q = p;             // COPIA implícita de bits; 'p' NO se invalida
    println!("{p:?} {q:?}"); // ambos validos
}
