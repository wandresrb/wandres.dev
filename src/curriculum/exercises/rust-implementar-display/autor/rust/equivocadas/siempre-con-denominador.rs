// concepto: rust-traits
use std::fmt;

pub struct Fraccion {
    pub num: i32,
    pub den: i32,
}

impl fmt::Display for Fraccion {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}/{}", self.num, self.den)
    }
}
