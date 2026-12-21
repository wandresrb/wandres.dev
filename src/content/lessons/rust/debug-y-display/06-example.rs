use std::fmt;

struct Dinero {
    centavos: i64,
}

impl fmt::Display for Dinero {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let signo = if self.centavos < 0 { "-" } else { "" };
        let abs = self.centavos.abs();
        write!(f, "{signo}{}.{:02} EUR", abs / 100, abs % 100)
    }
}

fn main() {
    let precio = Dinero { centavos: 1299 };
    println!("{precio}");                    // 12.99 EUR
    let etiqueta: String = precio.to_string(); // ToString gratis
}
