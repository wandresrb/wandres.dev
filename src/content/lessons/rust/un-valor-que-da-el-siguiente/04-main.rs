struct Cuenta {
    actual: u32,
    hasta: u32,
}

impl Iterator for Cuenta {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.actual < self.hasta {
            self.actual += 1;
            Some(self.actual)
        } else {
            None
        }
    }
}

fn main() {
    let mut c = Cuenta { actual: 0, hasta: 3 };
    println!("{:?}", c.next());
    println!("{:?}", c.next());
    println!("{:?}", c.next());
    println!("{:?}", c.next());
}
