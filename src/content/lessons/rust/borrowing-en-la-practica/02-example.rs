struct Contador { valor: u32 }

impl Contador {
    fn valor(&self) -> u32 { self.valor }          // solo lee: el llamador conserva el Contador
    fn incrementa(&mut self) { self.valor += 1; }  // muta en exclusiva: exige un binding `mut`
    fn consumir(self) -> u32 { self.valor }        // se apropia: tras llamarlo, el Contador ya no existe
}

fn main() {
    let mut c = Contador { valor: 0 };
    c.incrementa();
    c.incrementa();
    println!("{}", c.valor());   // 2: `c` sigue vivo tras leer
    let final_ = c.consumir();   // `c` se consume aquí
    println!("{final_}");        // 2
}
