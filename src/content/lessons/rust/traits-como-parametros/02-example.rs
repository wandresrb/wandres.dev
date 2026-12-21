use std::fmt::Display;

fn anunciar(x: impl Display) {
    println!(">> {x}");
}
