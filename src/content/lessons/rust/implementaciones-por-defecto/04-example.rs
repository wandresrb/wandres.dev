struct Persona { nombre: String }

impl Saludo for Persona {
    fn nombre(&self) -> String {
        self.nombre.clone()
    }
    // no implementamos saludar: heredamos el cuerpo por defecto
}

fn main() {
    let p = Persona { nombre: String::from("Ada") };
    println!("{}", p.saludar());   // Hola, Ada
}
