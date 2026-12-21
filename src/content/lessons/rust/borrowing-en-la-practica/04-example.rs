struct Documento {
    titulo: String,
    cuerpo: String,
}

fn main() {
    let mut doc = Documento {
        titulo: String::from("Nivel 9"),
        cuerpo: String::from("borrowing"),
    };

    let t = &doc.titulo;        // préstamo COMPARTIDO del campo `titulo`
    let c = &mut doc.cuerpo;    // préstamo MUTABLE de OTRO campo: disjuntos, permitido
    c.push_str(" a fondo");
    println!("{t}: {}", c.len());
}
