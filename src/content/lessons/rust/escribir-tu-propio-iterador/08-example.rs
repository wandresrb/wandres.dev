struct Cuenta {
    fin: u32,
    i: u32,
}

impl Iterator for Cuenta {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.i < self.fin {
            self.i += 1;
            Some(self.i)
        } else {
            None // aqui si se agota
        }
    }
}

fn main() {
    // Como Cuenta ya es Iterator, sum vino gratis con el contrato
    let total: u32 = Cuenta { fin: 5, i: 0 }.sum();
    assert_eq!(total, 15); // 1 + 2 + 3 + 4 + 5
}
