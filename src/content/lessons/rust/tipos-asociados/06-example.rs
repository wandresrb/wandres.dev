struct Contador { actual: u32, hasta: u32 }

impl Iterator for Contador {
    type Item = u32;                           // este iterador produce u32
    fn next(&mut self) -> Option<u32> {        // Option<Self::Item>, ya concreto
        if self.actual < self.hasta {
            self.actual += 1;
            Some(self.actual)
        } else {
            None
        }
    }
}
