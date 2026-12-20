// concepto: rust-traits
use std::fmt;

pub struct Fraccion {
    pub num: i32,
    pub den: i32,
}

impl fmt::Display for Fraccion {
    fn fmt(&self, _f: &mut fmt::Formatter) -> fmt::Result {
        if self.den == 1 {
            println!("{}", self.num);
        } else {
            println!("{}/{}", self.num, self.den);
        }
        Ok(())
    }
}
