use std::fmt::{Debug, Display};

fn describir<T: Display + Debug>(x: T) {
    println!("humano: {x}");     // usa Display
    println!("depuracion: {x:?}"); // usa Debug
}
