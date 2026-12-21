impl Reproductor {
    fn describir(&self) -> String {
        match &self.estado {
            Estado::Detenido => String::from("detenido"),
            Estado::Sonando { segundo } => format!("sonando, segundo {segundo}"),
            Estado::Pausado { segundo } => format!("en pausa, segundo {segundo}"),
        }
    }
}

fn main() {
    let r = Reproductor {
        cancion: String::from("Clair de lune"),
        estado: Estado::Pausado { segundo: 42 },
    };
    println!("{}: {}", r.cancion, r.describir());
}
