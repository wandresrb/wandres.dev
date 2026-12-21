#[derive(Debug, Clone)]
struct Perfil {
    nombre: String,
    etiquetas: Vec<String>,
}

fn main() {
    let a = Perfil { nombre: String::from("Ada"), etiquetas: vec![String::from("phd")] };
    let b = a.clone();   // copia PROFUNDA: reserva nuevo heap para el String y el Vec
    // 'a' sigue siendo válido; 'a' y 'b' no comparten ni un byte del heap
    println!("{a:?} / {b:?}");
}
