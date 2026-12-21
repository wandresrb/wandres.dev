use std::fmt::{Debug, Display};

pub trait Error: Debug + Display {
    // La causa subyacente, si existe. Por defecto, ninguna.
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        None
    }
}
