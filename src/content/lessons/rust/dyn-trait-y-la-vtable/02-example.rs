use std::mem::size_of;

trait Dibujar { fn dibujar(&self); }

fn main() {
    println!("{}", size_of::<&u8>());          // 8: puntero fino, una palabra
    println!("{}", size_of::<&dyn Dibujar>()); // 16: puntero gordo, dos palabras
}
