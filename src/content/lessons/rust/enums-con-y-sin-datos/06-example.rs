use std::mem::size_of;

enum Small { A, B, C }               // solo etiqueta: 1 byte
enum Payload { Nothing, Num(u64) }   // etiqueta + hueco para u64

fn main() {
    assert_eq!(size_of::<Small>(), 1);
    // el u64 exige alineacion de 8, asi que el total sube a 16
    assert_eq!(size_of::<Payload>(), 16);
}
