struct AlMenos<'a> {
    minimo: &'a usize,
}

impl AlMenos<'_> {
    fn llamar(&self, p: &str) -> bool {
        p.len() >= *self.minimo
    }
}

fn main() {
    let minimo = 5;
    let a_mano = AlMenos { minimo: &minimo };
    let closure = |p: &str| p.len() >= minimo;
    println!("{} {}", a_mano.llamar("cielo"), closure("cielo"));
    println!("{} {}", a_mano.llamar("sol"), closure("sol"));
}
