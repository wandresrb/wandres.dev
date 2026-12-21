#[derive(Debug, Clone)]
struct Perfil { nombre: String, etiquetas: Vec<String> }

let a = Perfil { nombre: String::from("Ada"), etiquetas: vec![] };
let b = a.clone();      // copia explícita; 'a' sigue siendo válido
