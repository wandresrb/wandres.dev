use std::cell::Cell;

fn main() {
    let celda = Cell::new(0);   // ¡binding inmutable!
    celda.set(42);              // y aun así mutamos el interior
    println!("{}", celda.get());
}
