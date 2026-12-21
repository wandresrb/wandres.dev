use std::fmt::{Debug, Display};

fn describe<T: Display + Debug + Clone>(x: T) -> T {
    println!("bonito: {x}");     // usa Display
    println!("crudo:  {x:?}");   // usa Debug
    x.clone()                    // usa Clone
}
