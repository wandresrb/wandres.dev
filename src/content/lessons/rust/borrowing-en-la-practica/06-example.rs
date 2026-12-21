impl Documento {
    fn titulo(&self) -> &str { &self.titulo }
    fn anexar(&mut self, s: &str) { self.cuerpo.push_str(s); }
}

fn main() {
    let mut doc = Documento {
        titulo: String::from("t"),
        cuerpo: String::from("c"),
    };

    // let t = doc.titulo();   // `&self`: presta TODO `doc`
    // doc.anexar(" x");       // ERROR E0502: `&mut self` choca con el `&` de `t` aún vivo

    // Solución 1: accede a los campos directamente y recupera el préstamo parcial.
    let t = &doc.titulo;
    doc.cuerpo.push_str(" x");   // campos disjuntos: compila
    println!("{t}");
}
