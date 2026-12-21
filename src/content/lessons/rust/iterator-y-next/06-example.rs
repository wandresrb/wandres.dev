struct Contador { actual: u32, hasta: u32 }

impl Iterator for Contador {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.actual < self.hasta {
            let n = self.actual;
            self.actual += 1;    // avanza el estado
            Some(n)
        } else {
            None                 // agotado
        }
    }
}
