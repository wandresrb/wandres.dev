use std::fmt;

// NO COMPILA (error E0117): ni Display ni Vec son tuyos.
impl fmt::Display for Vec<String> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "[{}]", self.join(", "))
    }
}
