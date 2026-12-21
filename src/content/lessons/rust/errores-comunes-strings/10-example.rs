struct Usuario { nombre: String }

impl Usuario {
    fn new(nombre: impl Into<String>) -> Usuario {
        Usuario { nombre: nombre.into() }  // &str reserva una vez; String se cede sin copiar
    }
}

let a = Usuario::new("Ada");                    // literal: una reserva
let b = Usuario::new(String::from("Turing"));   // String: cesión directa, sin copia extra
