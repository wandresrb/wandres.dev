struct Robot { serie: u32 }

impl Saludo for Robot {
    fn nombre(&self) -> String {
        format!("unidad-{}", self.serie)
    }

    fn saludar(&self) -> String {         // sobreescribe el default
        format!("BEEP. Identificador {}.", self.nombre())
    }
}

fn main() {
    let p = Persona { nombre: String::from("Ada") };
    let r = Robot { serie: 7 };
    println!("{}", p.saludar());   // Hola, Ada  (cuerpo por defecto)
    println!("{}", r.saludar());   // BEEP. Identificador unidad-7.  (sobreescrito)
}
