// Escrito a mano
fn max_i32(a: i32, b: i32) -> i32 { if a > b { a } else { b } }

// Genérico, que al instanciarse con i32 produce exactamente lo mismo
fn max<T: PartialOrd>(a: T, b: T) -> T { if a > b { a } else { b } }

fn main() {
    let x = max_i32(3, 9);   // versión artesanal
    let y = max(3, 9);       // max::<i32>, generado por monomorfización
    assert_eq!(x, y);        // mismo resultado y mismo código máquina
}
