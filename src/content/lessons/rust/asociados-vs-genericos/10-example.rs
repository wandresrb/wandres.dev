use std::ops::Add;

struct Metros(f64);
struct Pies(f64);

// Metros + Metros = Metros
impl Add for Metros {
    type Output = Metros;
    fn add(self, otro: Metros) -> Metros { Metros(self.0 + otro.0) }
}

// Metros + Pies = Metros: otro Rhs, misma Self, Output aun determinado por el par
impl Add<Pies> for Metros {
    type Output = Metros;
    fn add(self, otro: Pies) -> Metros { Metros(self.0 + otro.0 * 0.3048) }
}
